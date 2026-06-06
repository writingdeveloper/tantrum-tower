import { describe, it, expect } from "vitest";
import { ACT1, getStage, nextStageId, arcadeStage, applyStage } from "../../src/logic/campaign.js";
import { applyDifficulty } from "../../src/logic/difficulty.js";

// Full shape that applyDifficulty + applyStage touch (mirrors difficulty.test.ts baseConfig + firstDelaySec).
const baseConfig = () => ({
  workerCount: 0, shiftSeconds: 0, targetBuildings: 0, targetFloors: 0, slackMult: 1,
  rage: { decayPerSec: 0 }, production: { floorsPerBuilding: 3 },
  economy: { startFunds: 0, floorReward: 0 }, events: { badMult: 1, goodMult: 1, firstDelaySec: 18 },
});

describe("campaign", () => {
  it("ACT1 has 3 stages chained s1→s2→s3→null", () => {
    expect(ACT1.map((s) => s.id)).toEqual(["s1", "s2", "s3"]);
    expect(nextStageId("s1")).toBe("s2");
    expect(nextStageId("s2")).toBe("s3");
    expect(nextStageId("s3")).toBeNull();
  });
  it("getStage throws on an unknown id", () => {
    expect(() => getStage("nope")).toThrow();
  });
  it("applyStage forces workerCount = roster length and derives targetFloors = targetBuildings*3", () => {
    const c = applyStage(baseConfig(), getStage("s1")); // roster 4, targetBuildings override 1
    expect(c.workerCount).toBe(4);
    expect(c.targetBuildings).toBe(1);
    expect(c.targetFloors).toBe(3); // 1 * 3
    expect(c.shiftSeconds).toBe(200);
    expect(c.production.floorsPerBuilding).toBe(3); // NEVER changed
  });
  it("applyStage s3 = 2 buildings → 6 floors, roster 6", () => {
    const c = applyStage(baseConfig(), getStage("s3"));
    expect(c.targetBuildings).toBe(2);
    expect(c.targetFloors).toBe(6);
    expect(c.workerCount).toBe(6);
  });
  it("applyStage ignores non-whitelisted override keys (e.g. floorsPerBuilding)", () => {
    const stage = { id: "x", base: "easy", overrides: { floorsPerBuilding: 9, shiftSeconds: 111 }, roster: null };
    const c = applyStage(baseConfig(), stage);
    expect(c.production.floorsPerBuilding).toBe(3); // override rejected
    expect(c.shiftSeconds).toBe(111);               // whitelisted override applied
  });
  it("arcadeStage(mode) reduces applyStage to applyDifficulty (byte-identical CONFIG)", () => {
    const viaStage = applyStage(baseConfig(), arcadeStage("hard"));
    const viaDiff = applyDifficulty(baseConfig(), "hard");
    expect(viaStage).toEqual(viaDiff);
    expect(arcadeStage("normal").mode).toBe("arcade");
    expect(arcadeStage("normal").roster).toBeNull();
  });
});
