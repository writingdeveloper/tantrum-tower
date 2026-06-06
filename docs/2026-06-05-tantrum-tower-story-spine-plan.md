# Tantrum Tower — Story Mode Phase A (척추, ST1–ST6) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Story-Mode spine — pick "스토리 시작" → play 변두리 가설창고(s1) → win → "다음 현장" → 골목 빌라(s2) → 강변 첫 빌딩(s3), with the named crew (봉구·지훈·만식·태경) shown in the confront prompt and progress saved — while the existing **arcade quick-play stays byte-identical** (`e2e/game.spec.ts` must pass with **zero edits**).

**Architecture:** A stage = a difficulty `base` + a small whitelisted `overrides` patch + a fixed named `roster` (the established "a level = a config variant" seam). New THREE-free pure logic (`campaign.js`, `progress.js`, `seeds.js`) is Vitest-tested; the integration (`startGame`→`startShift`, named workers, result→next routing) is verified by the existing arcade e2e (0 edits) plus a new story smoke e2e. Cutscenes are **placeholder toasts** in this phase — the real dialogue boxes, stars, barks, camera, and voice are Phases B–D (separate plans). `floorsPerBuilding` stays **3** (invariant); scale is via `targetBuildings` only.

**Tech Stack:** Vanilla ES Modules (`.js`, no bundler), Three.js 0.184 (importmap CDN), Vitest (jsdom), Playwright. Branch: `feat/tantrum-tower-story-mode` (already created; design spec already committed). Spec: `docs/2026-06-05-tantrum-tower-story-mode-design.md`.

---

## Interfaces & Data Contracts (every task obeys these)

- **`campaign.js`** → `ACT1: StageDef[]`, `getStage(id)` (throws unknown), `nextStageId(id)`, `arcadeStage(mode)`, `applyStage(config, stage)` (mutates the live CONFIG singleton in place, returns it — same contract as `applyDifficulty`).
- **`progress.js`** → `defaultSave()`, `migrate(raw)→SaveV2|null`, `loadProgress()→SaveV2`, `saveProgress(save)`, `recordResult(save, stageId, verdict, stars, nextId)→save`. KEY `'tantrum-progress'` (separate from `'tantrum-settings'`).
- **`seeds.js`** → `SEED_OFFSET = { props:555, skyline:999, events:777, stage:1009, bark:1301 }`.
- **`spawn.js`** → `spawnWorkers(seed, count, archetypeIds?)` — when `archetypeIds` given, use it for archetypes (positions still deterministic); when omitted, identical to today (arcade byte-identical).
- **Data shapes:**
  - `StageDef = { id, order, title, base:'easy'|'normal'|'hard', overrides, roster:{kind:'fixed',members:[{archetypeId,name}]}|null, introId, outroWinId, outroLoseId, nextStageId, mode? }`
  - `overrides` whitelist (anything else ignored): `shiftSeconds, targetBuildings, workerCount, rageDecayPerSec, slackMult, startFunds, floorReward, eventBadMult, eventGoodMult, firstDelaySec` — **never `floorsPerBuilding`**.
  - `SaveV2 = { v:2, currentStageId, stages:{[id]:'locked'|'unlocked'|'cleared'}, stars:{[id]:0|1|2|3} }`
- **`game` new fields:** `game.stage` (current StageDef), `game.mode` (`'story'|'arcade'`), `game.stageId`, `game._verdictLatched`.
- **Stars are NOT computed in Phase A** — `recordResult(..., stars=0, ...)`. Real ratings land in Phase B (ST8). `progress.js` ships the full SaveV2 schema now so no rework later.

---

## File Structure Map

```
src/logic/
├── seeds.js          (NEW)  SEED_OFFSET registry (Task 1)
├── progress.js       (NEW)  SaveV2 campaign progress + localStorage (Task 2)
├── campaign.js       (NEW)  ACT1 StageDef[] + getStage/nextStageId/arcadeStage/applyStage (Task 3)
├── spawn.js          (MOD)  spawnWorkers gains optional archetypeIds (Task 4)
src/ui/
├── Menu.js           (MOD)  renderResult split (DOM) + stop() owned by caller + #result-next (Task 5)
├── ConfrontationPrompt.js (MOD) name = charName ?? archetype.label (Task 7)
src/
├── main.js           (MOD)  startGame→startShift, arcade preserved, verdict latch, onVerdict, story start, onNext, roster hook (Task 6)
index.html            (MOD)  #story-start-btn (in #menu), #result-next (in #result) (Tasks 5,6)
style.css             (MOD)  trivial styling for the two new buttons (Task 5)
tests/unit/
├── seeds.test.ts     (NEW)  (Task 1)
├── progress.test.ts  (NEW)  (Task 2)
├── campaign.test.ts  (NEW)  (Task 3)
├── spawn.test.ts     (MOD)  append roster-arg cases (Task 4)
e2e/
├── story.spec.ts     (NEW)  story-start smoke, 0 console errors (Task 8)
├── game.spec.ts      (0 EDITS — arcade byte-identical invariant)
```

---

# Task 1: `seeds.js` — RNG offset registry (pure, TDD)

**Files:**
- Create: `src/logic/seeds.js`
- Test: `tests/unit/seeds.test.ts`

- [ ] **Step 1: Write the failing test** — `tests/unit/seeds.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { SEED_OFFSET } from "../../src/logic/seeds.js";

describe("seeds", () => {
  it("exposes distinct integer offsets including stage + bark", () => {
    const vals = Object.values(SEED_OFFSET);
    expect(vals.every((n) => Number.isInteger(n))).toBe(true);
    expect(new Set(vals).size).toBe(vals.length); // all distinct → uncorrelated streams
    expect(SEED_OFFSET.events).toBe(777); // matches the existing arcade event stream
    expect(SEED_OFFSET.stage).toBe(1009);
    expect(SEED_OFFSET.bark).toBe(1301);
  });
});
```

- [ ] **Step 2: Run it red** — Run: `npm test -- seeds` · Expected: FAIL (module not found).

- [ ] **Step 3: Implement** — `src/logic/seeds.js`:

```js
// Single registry of per-stream RNG seed offsets so subsystems stay uncorrelated and the magic
// numbers live in one place. THREE-free. (Values match the existing inline offsets so streams are
// unchanged: spawn.js props=555/skyline=999, main.js events=777.)
export const SEED_OFFSET = {
  props: 555,    // spawnProps
  skyline: 999,  // spawnSkyline
  events: 777,   // site-event RNG (arcade + story baseline)
  stage: 1009,   // story-mode per-stage event stream offset
  bark: 1301,    // reactive bark picker (Phase B)
};
```

- [ ] **Step 4: Run it green** — Run: `npm test -- seeds` · Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/logic/seeds.js tests/unit/seeds.test.ts
git commit -m "feat(story): seed-offset registry (seeds.js)" -m "Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

# Task 2: `progress.js` — SaveV2 campaign progress (pure, TDD)

**Files:**
- Create: `src/logic/progress.js`
- Test: `tests/unit/progress.test.ts`

Clones the `settings.js` localStorage pattern; versioned so later acts migrate forward. Decoupled from `campaign.js` (caller passes `nextId`).

- [ ] **Step 1: Write the failing test** — `tests/unit/progress.test.ts`:

```ts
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
});
```

- [ ] **Step 2: Run it red** — Run: `npm test -- progress` · Expected: FAIL.

- [ ] **Step 3: Implement** — `src/logic/progress.js`:

```js
// Story-Mode campaign progress, persisted to localStorage. THREE-free. Versioned (SaveV2) so later
// acts can migrate forward without corrupting older saves. Separate key from settings.js.
const KEY = 'tantrum-progress';
const STAGE_IDS = ['s1', 's2', 's3'];

export function defaultSave() {
  return { v: 2, currentStageId: 's1', stages: { s1: 'unlocked', s2: 'locked', s3: 'locked' }, stars: {} };
}

function normalizeStars(stars) {
  const out = {};
  if (stars && typeof stars === 'object') {
    for (const id of STAGE_IDS) {
      const n = Math.floor(Number(stars[id]));
      if (Number.isFinite(n)) out[id] = Math.max(0, Math.min(3, n));
    }
  }
  return out;
}

// Returns a valid SaveV2 or null (caller falls back to defaultSave()). Never throws.
export function migrate(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const stages = (raw.stages && typeof raw.stages === 'object') ? raw.stages : defaultSave().stages;
  const currentStageId = typeof raw.currentStageId === 'string' ? raw.currentStageId : 's1';
  if (raw.v === 2) return { v: 2, currentStageId, stages, stars: normalizeStars(raw.stars) };
  if (raw.v === 1) return { v: 2, currentStageId, stages, stars: {} }; // v1 had no stars
  return null; // unknown / garbage
}

export function loadProgress() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(KEY)); } catch { raw = null; }
  return migrate(raw) || defaultSave();
}

export function saveProgress(save) {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* no localStorage / quota — ignore */ }
}

// Best-of stars; on win, clear the stage, unlock the next, advance the cursor. nextId may be null
// (last stage). Mutates + persists `save`, returns it. Pure of campaign.js (caller supplies nextId).
export function recordResult(save, stageId, verdict, stars, nextId) {
  const s = Math.max(0, Math.min(3, Math.floor(stars) || 0));
  save.stars[stageId] = Math.max(save.stars[stageId] || 0, s);
  if (verdict === 'win') {
    save.stages[stageId] = 'cleared';
    if (nextId) {
      if (save.stages[nextId] !== 'cleared') save.stages[nextId] = 'unlocked';
      save.currentStageId = nextId;
    }
  }
  saveProgress(save);
  return save;
}
```

- [ ] **Step 4: Run it green** — Run: `npm test -- progress` · Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/logic/progress.js tests/unit/progress.test.ts
git commit -m "feat(story): SaveV2 campaign progress (progress.js)" -m "Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

# Task 3: `campaign.js` — ACT1 stages + applyStage (pure, TDD)

**Files:**
- Create: `src/logic/campaign.js`
- Test: `tests/unit/campaign.test.ts`

- [ ] **Step 1: Write the failing test** — `tests/unit/campaign.test.ts`:

```ts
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
```

- [ ] **Step 2: Run it red** — Run: `npm test -- campaign` · Expected: FAIL.

- [ ] **Step 3: Implement** — `src/logic/campaign.js`:

```js
import { applyDifficulty } from './difficulty.js';

// A stage = a difficulty base + a small whitelisted override patch + a fixed named roster.
// floorsPerBuilding stays 3 (invariant); scale only via targetBuildings. Names: 봉구(dozer)/지훈(phone)/
// 만식(chatter)/태경(hothead); unnamed (name:null) = 조연 → ConfrontationPrompt falls back to 아키타입 라벨.
export const ACT1 = [
  {
    id: 's1', order: 1, title: '변두리 가설창고', base: 'easy',
    overrides: { targetBuildings: 1, shiftSeconds: 200, rageDecayPerSec: 3.0, slackMult: 1.25, startFunds: 6000, eventBadMult: 0.4, firstDelaySec: 30 },
    roster: { kind: 'fixed', members: [
      { archetypeId: 'dozer', name: '봉구' },
      { archetypeId: 'dozer', name: null },
      { archetypeId: 'dozer', name: null },
      { archetypeId: 'phone', name: '지훈' },
    ] },
    introId: 's1_intro', outroWinId: 's1_outro_win', outroLoseId: 's1_outro_lose', nextStageId: 's2',
  },
  {
    id: 's2', order: 2, title: '골목 빌라', base: 'normal',
    overrides: { targetBuildings: 1, shiftSeconds: 175, rageDecayPerSec: 2.6, slackMult: 1.0 },
    roster: { kind: 'fixed', members: [
      { archetypeId: 'dozer', name: '봉구' },
      { archetypeId: 'hothead', name: '태경' },
      { archetypeId: 'hothead', name: null },
      { archetypeId: 'chatter', name: '만식' },
      { archetypeId: 'phone', name: '지훈' },
    ] },
    introId: 's2_intro', outroWinId: 's2_outro_win', outroLoseId: 's2_outro_lose', nextStageId: 's3',
  },
  {
    id: 's3', order: 3, title: '강변 첫 빌딩', base: 'hard',
    overrides: { targetBuildings: 2, shiftSeconds: 215, slackMult: 0.95 },
    roster: { kind: 'fixed', members: [
      { archetypeId: 'dozer', name: '봉구' },
      { archetypeId: 'phone', name: '지훈' },
      { archetypeId: 'chatter', name: '만식' },
      { archetypeId: 'hothead', name: '태경' },
      { archetypeId: 'dozer', name: null },
      { archetypeId: 'hothead', name: null },
    ] },
    introId: 's3_intro', outroWinId: 's3_outro_win', outroLoseId: 's3_outro_lose', nextStageId: null,
  },
];

const BY_ID = Object.fromEntries(ACT1.map((s) => [s.id, s]));

export function getStage(id) {
  const s = BY_ID[id];
  if (!s) throw new Error(`unknown stage: ${id}`);
  return s;
}

export function nextStageId(id) { return getStage(id).nextStageId; }

// Arcade = a difficulty mode with no overrides and no roster → applyStage reduces to applyDifficulty.
export function arcadeStage(mode) {
  return {
    id: `arcade_${mode}`, order: 0, title: '', base: mode, overrides: {}, roster: null,
    introId: null, outroWinId: null, outroLoseId: null, nextStageId: null, mode: 'arcade',
  };
}

// Whitelist: which override keys are allowed, and how each writes into the live CONFIG. Anything
// not in this map (e.g. floorsPerBuilding) is silently ignored.
const OVERRIDE = {
  shiftSeconds:    (c, v) => { c.shiftSeconds = v; },
  rageDecayPerSec: (c, v) => { c.rage.decayPerSec = v; },
  slackMult:       (c, v) => { c.slackMult = v; },
  startFunds:      (c, v) => { c.economy.startFunds = v; },
  floorReward:     (c, v) => { c.economy.floorReward = v; },
  eventBadMult:    (c, v) => { c.events.badMult = v; },
  eventGoodMult:   (c, v) => { c.events.goodMult = v; },
  firstDelaySec:   (c, v) => { c.events.firstDelaySec = v; },
  workerCount:     (c, v) => { c.workerCount = v; },
  targetBuildings: (c, v) => { c.targetBuildings = v; c.targetFloors = v * c.production.floorsPerBuilding; },
};

// Mutates the live CONFIG singleton in place (same contract as applyDifficulty) and returns it.
export function applyStage(config, stage) {
  applyDifficulty(config, stage.base);
  const o = stage.overrides || {};
  for (const k of Object.keys(o)) { if (OVERRIDE[k]) OVERRIDE[k](config, o[k]); }
  if (stage.roster && stage.roster.kind === 'fixed') config.workerCount = stage.roster.members.length;
  return config;
}
```

- [ ] **Step 4: Run it green** — Run: `npm test -- campaign` · Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/logic/campaign.js tests/unit/campaign.test.ts
git commit -m "feat(story): ACT1 stages + applyStage/arcadeStage (campaign.js)" -m "Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

# Task 4: `spawn.js` — optional roster archetypes (pure, TDD)

**Files:**
- Modify: `src/logic/spawn.js:23-33` (`spawnWorkers`)
- Test: `tests/unit/spawn.test.ts` (append a describe block)

- [ ] **Step 1: Write the failing test** — append to the end of `tests/unit/spawn.test.ts`:

```ts
import { describe as describeRoster, it as itRoster, expect as expectRoster } from "vitest";
import { spawnWorkers as spawnWorkersRoster } from "../../src/logic/spawn.js";

describeRoster("spawnWorkers roster arg", () => {
  itRoster("uses the supplied archetypeIds in order", () => {
    const ids = ["hothead", "dozer", "chatter"];
    const out = spawnWorkersRoster(7777, 3, ids);
    expectRoster(out.map((w) => w.archetypeId)).toEqual(ids);
  });
  itRoster("keeps positions deterministic and identical with or without archetypeIds", () => {
    const a = spawnWorkersRoster(7777, 4);                                   // arcade path (RNG archetypes)
    const b = spawnWorkersRoster(7777, 4, ["dozer", "dozer", "dozer", "phone"]);
    // archetype source differs, but x/z draws are the same sequence → positions match exactly
    expectRoster(b.map((w) => [w.x, w.z])).toEqual(a.map((w) => [w.x, w.z]));
  });
  itRoster("without archetypeIds is unchanged (arcade byte-identical)", () => {
    const a = spawnWorkersRoster(7777, 5);
    const again = spawnWorkersRoster(7777, 5);
    expectRoster(a).toEqual(again);
    expectRoster(a.every((w) => typeof w.archetypeId === "string")).toBe(true);
  });
});
```

- [ ] **Step 2: Run it red** — Run: `npm test -- spawn` · Expected: FAIL (roster ids not honored).

- [ ] **Step 3: Implement** — replace `spawnWorkers` in `src/logic/spawn.js` (lines 23-33) with:

```js
export function spawnWorkers(seed, count, archetypeIds) {
  const rng = mulberry32(seed);
  const out = [];
  for (let i = 0; i < count; i++) {
    // Always consume the archetype draw so x/z stay identical whether or not a roster is supplied.
    const rolled = ARCHETYPE_LIST[Math.floor(rng() * ARCHETYPE_LIST.length)].id;
    const archetypeId = archetypeIds ? archetypeIds[i] : rolled;
    const x = +((rng() * 2 - 1) * WORKER_SPAWN.halfX).toFixed(3);
    const z = +(WORKER_SPAWN.centerZ + (rng() * 2 - 1) * WORKER_SPAWN.halfZ).toFixed(3);
    out.push({ id: i, archetypeId, x, z });
  }
  return out;
}
```

- [ ] **Step 4: Run it green** — Run: `npm test -- spawn` · Expected: PASS. Then `npm test` (full suite) · Expected: all green (existing spawn cases unaffected since the no-arg path is byte-identical).

- [ ] **Step 5: Commit**

```bash
git add src/logic/spawn.js tests/unit/spawn.test.ts
git commit -m "feat(story): spawnWorkers optional roster archetypes" -m "Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

# Task 5: `Menu` — split renderResult/stop + `#result-next` (UI)

**Files:**
- Modify: `src/ui/Menu.js`
- Modify: `index.html` (add `#result-next` inside `#result`)
- Modify: `style.css` (trivial)

Splits the DOM render from `stop()` (so a later cutscene outro can keep the loop alive) and adds the story "다음 현장" button. **Arcade behavior is identical:** `showResult(status)` = `renderResult` + `stop()`, `#result-next` stays hidden unless story+win+hasNext.

- [ ] **Step 1: Add the button** — in `index.html`, inside `<div id="result"> … <div class="panel">`, immediately AFTER the `result-restart` button line (currently `<button id="result-restart" class="btn-primary">다시 도전 (R)</button>`), add:

```html
      <button id="result-next" class="btn-primary hidden">▶ 다음 현장</button>
```

- [ ] **Step 2: Style it** — append to `style.css`:

```css
#result-next { margin-top: 10px; }
#story-start-btn { margin-bottom: 12px; }
```

- [ ] **Step 3: Rewrite `Menu`** — replace the whole body of `src/ui/Menu.js` with (constructor now takes a handlers object `{ onRestart, onNext }`; `renderResult` does DOM only; `showResult` = render + stop for the arcade caller):

```js
import { CONFIG } from '../logic/config.js';
import { computeScore } from '../logic/scoring.js';

export class Menu {
  constructor(game, handlers) {
    this.game = game;
    this.onRestart = (handlers && handlers.onRestart) || (() => {});
    this.onNext = (handlers && handlers.onNext) || (() => {});
    this.pauseEl = document.getElementById('pause');
    this.resultEl = document.getElementById('result');
    this.resultTitle = document.getElementById('result-title');
    this.resultDetail = document.getElementById('result-detail');
    this.resultNext = document.getElementById('result-next');
    this.paused = false;

    document.getElementById('resume-btn').addEventListener('click', () => this.togglePause(false));
    document.getElementById('restart-btn').addEventListener('click', () => this._restart());
    document.getElementById('result-restart').addEventListener('click', () => this._restart());
    if (this.resultNext) this.resultNext.addEventListener('click', () => this._next());

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && this.game.status === 'playing') this.togglePause(!this.paused);
      if (e.code === 'KeyR' && (this.game.status === 'win' || this.game.status === 'defeat')) this._restart();
    });
  }

  _restart() {
    this.pauseEl.classList.add('hidden');
    this.resultEl.classList.add('hidden');
    this.paused = false;
    this.onRestart();
  }

  _next() {
    this.resultEl.classList.add('hidden');
    this.onNext();
  }

  togglePause(on) {
    this.paused = on;
    this.pauseEl.classList.toggle('hidden', !on);
    if (on) {
      this.game.stop();
      if (this.game.input) this.game.input.clearTactics();
      if (this.game.hireMenu) this.game.hireMenu.setOpen(false);
    } else {
      this.game.start();
    }
  }

  // DOM only — does NOT stop the loop. `extra.result` is a frozen snapshot (story); arcade reads live state.
  renderResult(status, extra = {}) {
    const g = this.game;
    const r = extra.result || {
      floorsBuilt: g.build.floorsBuilt, targetFloors: CONFIG.targetFloors, incidents: g.incidents,
      score: computeScore({ elapsed: g.elapsed, shiftSeconds: CONFIG.shiftSeconds, floorsBuilt: g.build.floorsBuilt, targetFloors: CONFIG.targetFloors, combo: g.combo, incidents: g.incidents }),
    };
    this.resultTitle.textContent = status === 'win' ? '🏆 완공!' : '💥 현장 붕괴';
    this.resultDetail.textContent = `${r.floorsBuilt}/${r.targetFloors}층 · 사고 ${r.incidents}회 · 점수 ${r.score}`;
    if (this.resultNext) this.resultNext.classList.toggle('hidden', !(extra.mode === 'story' && status === 'win' && extra.hasNext));
    this.resultEl.classList.remove('hidden');
  }

  // Arcade entry point: render + stop the loop (unchanged behavior).
  showResult(status, extra = {}) {
    this.renderResult(status, extra);
    this.game.stop();
  }
}
```

- [ ] **Step 4: Verify** — Run: `npm run type-check` (clean) and `npm run test:e2e -- game.spec.ts` (3/3, 0 console errors — arcade result still renders, `#result-next` stays hidden). Manual: `npm run dev`, play arcade to a result, confirm the result card looks identical and no "다음 현장" button appears.

- [ ] **Step 5: Commit**

```bash
git add src/ui/Menu.js index.html style.css
git commit -m "refactor(story): split Menu.renderResult from stop() + add #result-next (arcade-identical)" -m "Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

# Task 6: `main.js` — `startShift` refactor + arcade preserved + progression (integration)

**Files:**
- Modify: `src/main.js`
- Modify: `index.html` (add `#story-start-btn` inside `#menu`)

This is the integration. The arcade path must stay byte-identical: `#start-btn` → `startShift(arcadeStage(selectedMode))` reproduces the old `startGame(mode)` exactly (no roster, event seed `+777`, identical result). Story adds: `#story-start-btn` → `startShift(getStage(SAVE.currentStageId))`, named workers, a placeholder stage-title toast, and `#result-next` → next stage.

- [ ] **Step 1: Add the story start button** — in `index.html`, inside `<div id="menu">`'s `.panel`, between the `<p class="subtitle">…</p>` line and `<div class="difficulty" id="difficulty">`, insert:

```html
      <button id="story-start-btn" class="btn-primary">📖 스토리 시작</button>
```

- [ ] **Step 2: Update imports** — in `src/main.js`, replace the line `import { applyDifficulty } from './logic/difficulty.js';` with:

```js
import { getStage, nextStageId, applyStage, arcadeStage } from './logic/campaign.js';
import { loadProgress, recordResult } from './logic/progress.js';
import { SEED_OFFSET } from './logic/seeds.js';
```

And change `import { evaluate } from './logic/scoring.js';` to:

```js
import { evaluate, computeScore } from './logic/scoring.js';
```

- [ ] **Step 3: Load progress once** — in the static-setup block, right after `game.managers = [];` (the line near `const audio = new AudioManager();`), add:

```js
  const SAVE = loadProgress();
```

- [ ] **Step 4: Roster hook in `buildWorld`** — in `buildWorld()`, replace the worker-spawn section (the `placed = spawnWorkers(...)` line through the `for (const p of placed) { … }` loop) with:

```js
    const roster = game.stage && game.stage.roster ? game.stage.roster.members : null;
    const archetypeIds = roster ? roster.map((m) => m.archetypeId) : undefined;
    placed = spawnWorkers(CONFIG.seed, CONFIG.workerCount, archetypeIds);
    const rng = mulberry32(CONFIG.seed + 99);
    for (const p of placed) {
      const wk = game.add(new Worker(createWorker(p.id, p.archetypeId, rng), p.x, p.z, CONFIG.exit));
      if (roster && roster[p.id]) wk.charName = roster[p.id].name || null;
      if (game._workerModel && game._charLoader) wk.setModel(game._workerModel, game._charLoader);
      workers.push(wk);
    }
```

- [ ] **Step 5: Replace `startGame(mode)` with `startShift(stageConfig)`** — replace the entire `function startGame(mode) { … }` definition with:

```js
  function startShift(stageConfig) {
    game.stage = stageConfig;
    game.mode = stageConfig.mode || 'story';
    game.stageId = stageConfig.id;
    applyStage(CONFIG, stageConfig);
    game.difficulty = stageConfig.base; // kept for any difficulty-reading code + restart fallback
    game.status = 'playing';
    game.elapsed = 0;
    game.build = { progress: 0, floorsBuilt: 0 };
    game.combo = 0;
    game.incidents = 0;
    game._verdictLatched = false; // ST1 latch: showResult fires exactly once per shift
    game.crewRemaining = CONFIG.workerCount;
    if (game.diorama) { game.diorama.mode = 'overseer'; game.diorama.focus = null; }
    eventToastCh.reset();
    rewardToastCh.reset();
    if (game.fx) game.fx.reset();
    buildWorld();
    game._session = (game._session || 0) + 1;
    game.economy = createEconomy(CONFIG.economy.startFunds);
    // Story stages get their own deterministic event stream (offset 1009); arcade keeps 777 (byte-identical).
    const eventOffset = game.mode === 'story' ? SEED_OFFSET.stage : SEED_OFFSET.events;
    game._eventRng = mulberry32((CONFIG.seed + eventOffset + (game._session || 0) * 2654435761) >>> 0);
    game._eventTimer = CONFIG.events.firstDelaySec;
    try {
      const ed = parseFloat(new URLSearchParams(location.search).get('eventDelay'));
      if (isFinite(ed) && ed >= 0) game._eventTimer = ed;
    } catch (e) { /* no URL/search — keep default */ }
    game._eventCtx = { firstEvent: true, lastKind: null };
    game._eventState = initEventState();
    applyRetroToObject(game.scene, { snap: 160, affine: false });
    menuEl.classList.add('hidden');
    hudEl.classList.remove('hidden');
    hireMenu.show();
    hireMenu.refresh();
    // Phase A placeholder for the intro cutscene (ST7 replaces this with StoryScene).
    if (game.mode === 'story' && stageConfig.title) showRewardToast(`🏗️ ${stageConfig.title}`);
    game.start();
  }

  function showMenu() {
    game.status = 'menu';
    game.stop();
    hudEl.classList.add('hidden');
    if (game.hireMenu) game.hireMenu.hide();
    menuEl.classList.remove('hidden');
  }

  // Single-fire verdict handler (called from game.step behind the _verdictLatched guard).
  function onVerdict(verdict) {
    game.status = verdict;
    if (game.hireMenu) game.hireMenu.hide();
    if (game.mode === 'story') {
      const snapshot = {
        floorsBuilt: game.build.floorsBuilt, targetFloors: CONFIG.targetFloors, incidents: game.incidents,
        score: computeScore({ elapsed: game.elapsed, shiftSeconds: CONFIG.shiftSeconds, floorsBuilt: game.build.floorsBuilt, targetFloors: CONFIG.targetFloors, combo: game.combo, incidents: game.incidents }),
      };
      const nextId = nextStageId(game.stageId);
      recordResult(SAVE, game.stageId, verdict, 0, nextId); // stars=0 in Phase A (real stars: ST8)
      menu.showResult(verdict, { mode: 'story', result: snapshot, hasNext: verdict === 'win' && !!nextId });
    } else {
      menu.showResult(verdict);
    }
  }
```

> Note: the design's "ST1 verdict latch" is the `_verdictLatched` flag + the guard added in Step 7 — it has no observable effect yet (the loop still stops on result in Phase A) but makes single-fire structural for the Phase C cutscene outro.

- [ ] **Step 6: Update the `Menu` instantiation** — replace the line `const menu = new Menu(game, () => startGame(game.difficulty || selectedMode));` with:

```js
  const menu = new Menu(game, {
    onRestart: () => startShift(game.stage),
    onNext: () => { const n = nextStageId(game.stageId); if (n) startShift(getStage(n)); else showMenu(); },
  });
```

- [ ] **Step 7: Latch the verdict block** — in `game.step`, replace the final verdict block:

```js
    if (verdict !== 'playing') { g.status = verdict; if (g.hireMenu) g.hireMenu.hide(); menu.showResult(verdict); }
```

with:

```js
    if (verdict !== 'playing' && !g._verdictLatched) { g._verdictLatched = true; onVerdict(verdict); }
```

- [ ] **Step 8: Wire the start buttons** — replace the existing `startBtn.addEventListener('click', () => { … startGame(selectedMode); });` block with:

```js
  startBtn.addEventListener('click', () => {
    audio.init();
    audio.setMuted(SETTINGS.muted);
    audio.resume();
    startShift(arcadeStage(selectedMode));
  });

  const storyStartBtn = document.getElementById('story-start-btn');
  if (storyStartBtn) storyStartBtn.addEventListener('click', () => {
    audio.init();
    audio.setMuted(SETTINGS.muted);
    audio.resume();
    startShift(getStage(SAVE.currentStageId));
  });
```

- [ ] **Step 9: Verify arcade is byte-identical** — Run: `npm run type-check` (clean), then `npm run test:e2e -- game.spec.ts` · Expected: **3/3, 0 console errors** (arcade easy → start → tactics → hire → restart all unchanged). If anything in `game.spec.ts` is red, the arcade path diverged — fix `startShift(arcadeStage(...))` to match old `startGame` exactly (do NOT edit the test).

- [ ] **Step 10: Verify story progression manually** — `npm run dev`: click "📖 스토리 시작" → toast "🏗️ 변두리 가설창고", 4 workers spawn, the confront prompt shows 봉구/지훈 (named) and 졸보 (조연 fallback). Win the stage → result card shows "▶ 다음 현장" → click → 골목 빌라(s2) loads with 5 workers incl. 태경. Reload the page mid-campaign and confirm "스토리 시작" resumes at the last unlocked stage (saved progress).

- [ ] **Step 11: Commit**

```bash
git add src/main.js index.html
git commit -m "feat(story): startShift refactor — story progression + named roster (arcade byte-identical)" -m "Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

# Task 7: `ConfrontationPrompt` — show character names (UI)

**Files:**
- Modify: `src/ui/ConfrontationPrompt.js:28`

- [ ] **Step 1: Use charName with archetype fallback** — replace line 28:

```js
    this.nameEl.textContent = getArchetype(w.logic.archetypeId).label;
```

with:

```js
    this.nameEl.textContent = w.charName ?? getArchetype(w.logic.archetypeId).label;
```

- [ ] **Step 2: Verify** — Run: `npm run type-check` (clean) and `npm run test:e2e -- game.spec.ts` (3/3 — arcade workers have no `charName` → still show 졸보/폰충/… labels, unchanged). Manual: in story s1, approach 봉구 → prompt reads "봉구"; approach a 조연 dozer → reads "졸보".

- [ ] **Step 3: Commit**

```bash
git add src/ui/ConfrontationPrompt.js
git commit -m "feat(story): show worker charName in the confront prompt (archetype fallback)" -m "Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

# Task 8: Balance pass + story smoke e2e + full gates (finalize)

**Files:**
- Modify: `src/logic/campaign.js` (tune `overrides` only, if a playtest demands it)
- Create: `e2e/story.spec.ts`
- Modify: `docs/2026-06-05-tantrum-tower-story-mode-design.md` (mark Phase A status)

- [ ] **Step 1: Story smoke e2e** — create `e2e/story.spec.ts`:

```ts
import { test, expect } from "@playwright/test";

test.describe("Tantrum Tower — Story Mode", () => {
  test("story start enters stage 1 without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/index.html");
    await page.locator("#story-start-btn").click();
    await expect(page.locator("canvas#game")).toBeVisible();
    await expect(page.locator("#hud")).toBeVisible();
    await page.waitForTimeout(1200);
    expect(errors, errors.join("\n")).toHaveLength(0);
  });
});
```

- [ ] **Step 2: Balance playtest** — `npm run dev`, play all three stages. Confirm the design intent:
  - **s1** is a gentle win (졸보만 → 윽박 안전, 200초 여유).
  - **s2** punishes 윽박-spam — pushing 태경(다혈질) past flee should riot; the stage should feel winnable **only by switching to 달래기**. If s2 is unwinnable even with soothe, relax `rageDecayPerSec` (2.6→2.4) or `slackMult` (1.0→1.05) in `campaign.js` s2 `overrides`. If it's trivially winnable by spamming 윽박, tighten `rageDecayPerSec` (2.6→2.8).
  - **s3** is tight but winnable (2 buildings / 6 floors / 215s). Adjust only `overrides` (never `floorsPerBuilding`).
  - Record any number changes in the commit message. (Stars/thresholds are Phase B.)

- [ ] **Step 3: Full gates** — run all and confirm green:

```bash
npm test
npm run type-check
npm run test:e2e
```

Expected: unit all pass (incl. new seeds/progress/campaign/spawn); `tsc --noEmit` clean; e2e **4/4** (3 arcade `game.spec.ts` unchanged + 1 new `story.spec.ts`), 0 console errors.

- [ ] **Step 4: Mark Phase A done** — in `docs/2026-06-05-tantrum-tower-story-mode-design.md`, under §14, append a line: `> **Phase A (ST1–ST6) 구현 완료 (2026-06-05):** 스토리 진행 골격 + 네임드 크루 + SaveV2, 아케이드 byte-identical. 다음: Phase B (ST7–ST10 대사·StoryScene·별점·바크).`

- [ ] **Step 5: Commit**

```bash
git add src/logic/campaign.js e2e/story.spec.ts docs/2026-06-05-tantrum-tower-story-mode-design.md
git commit -m "feat(story): Phase A balance pass + story smoke e2e; mark spine done" -m "Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Self-Review (writing-plans checklist)

**1. Spec coverage (design §14 ST1–ST6):**
- ST1 verdict latch → Task 6 Steps 5,7 (`_verdictLatched` flag + guard). ✓
- ST2 progress + seeds (+ Menu stop() split) → Tasks 1,2,5. ✓
- ST3 campaign + applyStage + arcadeStage + spawnWorkers roster arg → Tasks 3,4. ✓
- ST4 startShift refactor + roster hook + `#result-next` + onRestart/onNext stage-aware → Tasks 5,6. ✓ **GATE** (placeholder text drives s1→s2→s3) = Task 6 Step 10. ✓
- ST5 named crew → Task 7. ✓
- ST6 balance pass → Task 8. ✓
- Deferred-and-noted: HireMenu `status==='playing'` gate (only needed once cutscene exists → Phase C/ST11; current `running` gate already blocks pause). `archetypes.js name` field NOT added — `ConfrontationPrompt` falls back to `.label`, so the field would be dead (YAGNI). StoryScene/stars/barks/camera/voice = Phases B–D. **No Phase-A gap.**

**2. Placeholder scan:** No "TBD/TODO/handle edge cases". Every code step shows complete code or an exact old→new replacement. The single "placeholder" is intentional product scope (the stage-title toast standing in for the ST7 cutscene), explicitly labeled.

**3. Type/signature consistency:** `applyStage(config,stage)` / `arcadeStage(mode)` / `getStage(id)` / `nextStageId(id)` used identically in Tasks 3 & 6. `spawnWorkers(seed,count,archetypeIds?)` defined in Task 4, called in Task 6 Step 4. `recordResult(save,stageId,verdict,stars,nextId)` defined Task 2, called Task 6 Step 5. `Menu(game,{onRestart,onNext})` + `showResult(status,extra)` / `renderResult(status,extra)` defined Task 5, used Task 6 Steps 5,6. `wk.charName` set Task 6 Step 4, read Task 7. `SEED_OFFSET.stage/.events` defined Task 1, used Task 6 Step 5. `game.mode/.stage/.stageId/._verdictLatched` set in `startShift`, read in `onVerdict`/`onNext`/verdict guard. Consistent. ✓

**4. Arcade byte-identical invariant:** `startShift(arcadeStage(mode))` = `applyDifficulty(mode)` (Task 3 test) + roster null (no archetypeIds → spawn unchanged, Task 4 test) + event seed `+777` (Task 6 Step 5) + `showResult(status)` live-state render (Task 5) + `#result-next` hidden. `e2e/game.spec.ts` runs with **0 edits** as the executable proof (Task 6 Step 9, Task 8 Step 3).
