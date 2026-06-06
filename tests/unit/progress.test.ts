import { describe, it, expect, beforeEach } from "vitest";
import { defaultSave, migrate, loadProgress, saveProgress, recordResult } from "../../src/logic/progress.js";

beforeEach(() => { try { localStorage.clear(); } catch { /* no localStorage */ } });

describe("progress", () => {
  it("defaultSave starts at s1, s1 unlocked, no stars", () => {
    const s = defaultSave();
    expect(s.v).toBe(2);
    expect(s.currentStageId).toBe("s1");
    expect(s.stages).toEqual({ s1: "unlocked", s2: "locked", s3: "locked" });
    expect(s.stars).toEqual({});
  });
  it("migrate passes a v2 save through and clamps stars to ints 0..3", () => {
    const m = migrate({ v: 2, currentStageId: "s2", stages: { s1: "cleared", s2: "unlocked", s3: "locked" }, stars: { s1: 5, s2: -1, s3: 2.7 } });
    expect(m.currentStageId).toBe("s2");
    expect(m.stars).toEqual({ s1: 3, s2: 0, s3: 2 });
  });
  it("migrate grafts empty stars onto a v1 save, preserving unlocks", () => {
    const m = migrate({ v: 1, currentStageId: "s2", stages: { s1: "cleared", s2: "unlocked", s3: "locked" } });
    expect(m.v).toBe(2);
    expect(m.stages.s1).toBe("cleared");
    expect(m.stars).toEqual({});
  });
  it("migrate returns null for garbage / unknown version", () => {
    expect(migrate(null)).toBeNull();
    expect(migrate("nope")).toBeNull();
    expect(migrate({ v: 0 })).toBeNull();
    expect(migrate({})).toBeNull();
  });
  it("loadProgress returns defaultSave on truncated JSON", () => {
    try { localStorage.setItem("tantrum-progress", '{"v":2,'); } catch { /* skip */ }
    expect(loadProgress().currentStageId).toBe("s1");
  });
  it("saveProgress + loadProgress round-trip", () => {
    const s = defaultSave(); s.currentStageId = "s3"; s.stars.s1 = 3;
    saveProgress(s);
    const r = loadProgress();
    expect(r.currentStageId).toBe("s3");
    expect(r.stars.s1).toBe(3);
  });
  it("recordResult on win clears the stage, unlocks + advances to next, best-of stars", () => {
    const s = defaultSave();
    recordResult(s, "s1", "win", 2, "s2");
    expect(s.stages.s1).toBe("cleared");
    expect(s.stages.s2).toBe("unlocked");
    expect(s.currentStageId).toBe("s2");
    expect(s.stars.s1).toBe(2);
    recordResult(s, "s1", "win", 1, "s2"); // a worse replay must not lower the best
    expect(s.stars.s1).toBe(2);
  });
  it("recordResult on defeat leaves the stage unlocked (not cleared)", () => {
    const s = defaultSave();
    recordResult(s, "s1", "defeat", 0, "s2");
    expect(s.stages.s1).toBe("unlocked");
    expect(s.currentStageId).toBe("s1");
  });
  it("saveProgress does not throw when localStorage is unavailable", () => {
    expect(() => saveProgress(defaultSave())).not.toThrow();
  });
  it("recordResult does not regress the cursor when replaying an earlier cleared stage", () => {
    const s = { v: 2, currentStageId: "s3", stages: { s1: "cleared", s2: "cleared", s3: "unlocked" }, stars: { s1: 2 } };
    recordResult(s, "s1", "win", 3, "s2");
    expect(s.currentStageId).toBe("s3"); // cursor not pulled back to s2
    expect(s.stages.s2).toBe("cleared"); // already-cleared next stage untouched
    expect(s.stars.s1).toBe(3);          // best-of still recorded
  });
});
