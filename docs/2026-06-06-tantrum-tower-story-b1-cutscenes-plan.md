# Tantrum Tower — Story Mode Phase B1 (ST7: static-DOM cutscenes) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Phase-A placeholder stage-title toast with real **intro & outro dialogue cutscenes** — static DOM dialogue boxes (portrait emoji + name + text, advance/skip), driven by a pure linear dialogue runner, with the actual Act 1 Korean script (강철수 + 봉구/지훈/만식/태경 + 마동탁). No camera/animation yet (that is Phase C/ST11); reduced-motion is satisfied for free.

**Architecture:** A pure `logic/dialogue.js` cursor runner (THREE-free, Vitest) + a `story/characters.js` single-source name/emote table + a `story/script_act1.js` data file with the intro/outro scripts. A new `ui/StoryScene.js` owns the `#story` DOM overlay and plays a script to an `onComplete` callback. `main.js` wires the **intro before `game.start()`** (sim not yet running) and the **outro after a story verdict, before `showResult`** (sim frozen because `status !== 'playing'`; loop still renders). Arcade is untouched (`game.mode !== 'story'` → no cutscenes; `game.spec.ts` 0 edits).

**Tech Stack:** Vanilla ES Modules, Three.js 0.184 (importmap), Vitest (jsdom), Playwright. Branch `feat/tantrum-tower-story-mode` (Phase A merged into it). Spec: `docs/2026-06-05-tantrum-tower-story-mode-design.md` §6 (cutscene lifecycle, 단계1 static box) + §9 (dialogue).

---

## Interfaces & Data Contracts

- **`logic/dialogue.js`** (pure): `createRunner(script)→{script,i:0}`, `current(r)→DlgLine|null`, `advance(r)→r`, `isDone(r)→bool`.
- **`story/characters.js`**: `CHARACTERS = { kang, bonggu, jihun, mansik, taegyeong, madongtak, narration }` → `{ name, emote }`.
- **`story/script_act1.js`**: `SCRIPTS_ACT1 = { s1_intro, s1_outro_win, s1_outro_lose, s2_intro, … }` (keyed by the `introId/outroWinId/outroLoseId` already on each `StageDef`); `getScript(id)→DlgScript|null`.
- **`DlgLine` = `{ who, name?, text, emote? }`** (cam/voiceId fields come in Phase C/D — forward-compatible, ignored here).
- **`DlgScript` = `{ id, lines: DlgLine[] }`**.
- **`ui/StoryScene.js`**: `new StoryScene()`; `play(script, onComplete)` — shows the box, drives advance/skip, calls `onComplete()` exactly once when the script ends or is skipped; `play(null/empty, cb)` calls `cb()` synchronously (so missing scripts are a clean no-op).
- **main.js**: `startShift` plays the intro (story only) before starting the loop; `onVerdict` plays the outro (story only) before `showResult`. A `?skipCut=1` URL hook makes `StoryScene.play` resolve instantly (fast e2e).

---

## File Structure Map

```
src/logic/dialogue.js     (NEW)  pure linear cursor runner
src/story/characters.js   (NEW)  charId → {name, emote} single source
src/story/script_act1.js  (NEW)  Act 1 intro/outro dialogue data + getScript
src/ui/StoryScene.js      (NEW)  #story overlay driver (advance/skip, onComplete)
src/main.js               (MOD)  intro before game.start(); outro before showResult; ?skipCut; HireMenu status gate import note
src/ui/HireMenu.js        (MOD)  gate KeyH/toggle on status==='playing' && running (so the outro box can't open hire)
index.html                (MOD)  #story overlay
style.css                 (MOD)  #story styling (reuses .overlay/.panel)
tests/unit/dialogue.test.ts (NEW)
e2e/story.spec.ts         (MOD)  assert the intro cutscene shows + is skippable to play
```

---

# Task 1: `dialogue.js` — pure linear runner (TDD)

**Files:** Create `src/logic/dialogue.js`; Test `tests/unit/dialogue.test.ts`.

- [ ] **Step 1: failing test** `tests/unit/dialogue.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { createRunner, current, advance, isDone } from "../../src/logic/dialogue.js";

const script = { id: "t", lines: [{ who: "kang", text: "A" }, { who: "bonggu", text: "B" }] };

describe("dialogue", () => {
  it("walks lines in order then is done", () => {
    const r = createRunner(script);
    expect(isDone(r)).toBe(false);
    expect(current(r).text).toBe("A");
    advance(r);
    expect(current(r).text).toBe("B");
    advance(r);
    expect(isDone(r)).toBe(true);
    expect(current(r)).toBeNull();
  });
  it("advancing past the end stays done and null (no throw)", () => {
    const r = createRunner({ id: "e", lines: [] });
    expect(isDone(r)).toBe(true);
    expect(current(r)).toBeNull();
    expect(() => advance(r)).not.toThrow();
    expect(isDone(r)).toBe(true);
  });
});
```

- [ ] **Step 2: red** — `npm test -- dialogue` → FAIL.

- [ ] **Step 3: implement** `src/logic/dialogue.js`:

```js
// Pure linear dialogue cursor. THREE-free, DOM-free. No branching/choices (Act 1 is linear).
export function createRunner(script) { return { script, i: 0 }; }
export function current(r) { return r.script.lines[r.i] || null; }
export function advance(r) { if (r.i < r.script.lines.length) r.i += 1; return r; }
export function isDone(r) { return r.i >= r.script.lines.length; }
```

- [ ] **Step 4: green** — `npm test -- dialogue` → PASS. `npm run type-check` → clean.

- [ ] **Step 5: commit**

```
git add src/logic/dialogue.js tests/unit/dialogue.test.ts
git commit -m "feat(story): linear dialogue runner (dialogue.js)" -m "Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

# Task 2: `characters.js` + `script_act1.js` — Act 1 dialogue data

**Files:** Create `src/story/characters.js`, `src/story/script_act1.js`. (Pure data; no test beyond load — covered by the e2e + Task 4 wiring.)

- [ ] **Step 1: `src/story/characters.js`**:

```js
// Single source of truth: charId → display name + portrait emoji. Referenced by scripts, the StoryScene,
// and (later) barks/voice so a name/emoji is never duplicated. 'narration' renders no name/portrait.
export const CHARACTERS = {
  kang:      { name: '강철수', emote: '😤' },
  bonggu:    { name: '봉구',   emote: '💤' },
  jihun:     { name: '지훈',   emote: '📱' },
  mansik:    { name: '만식',   emote: '💬' },
  taegyeong: { name: '태경',   emote: '😡' },
  madongtak: { name: '마동탁', emote: '😏' },
  narration: { name: '',       emote: '' },
};
```

- [ ] **Step 2: `src/story/script_act1.js`** — the Act 1 intro/outro scripts (keys match `StageDef.introId`/`outroWinId`/`outroLoseId`). Tone: 막장-건설 underdog comedy; the 3-beat arc 무관심→밑바닥→팀.

```js
// Act 1 「철거반의 봄」 cutscene scripts. who = CHARACTERS key. Lines are short (one DOM box each).
export const SCRIPTS_ACT1 = {
  // ── S1 변두리 가설창고 — 무관심 ──
  s1_intro: { id: 's1_intro', lines: [
    { who: 'narration', text: '태산건설 변두리 하청 현장. 강철수 반장이 첫 출근했다.' },
    { who: 'kang', emote: '😤', text: '에이스 반장 강철수가… 이런 자투리 땅에 가설창고라니. 좌천도 이런 좌천이 없네.' },
    { who: 'kang', emote: '😤', text: '게다가 회사가 "못 자르는" 폐급만 넷을 붙여놨어. 같이 망하라는 거지.' },
    { who: 'bonggu', emote: '💤', text: '(꾸벅꾸벅) …반장님 오셨어요? 저 봉구는… 5분만 더…' },
    { who: 'kang', emote: '😤', text: '5분은 무슨! 공구리 굳기 전에 움직여! …좋아, 바닥부터 다시 쌓는다.' },
  ]},
  s1_outro_win: { id: 's1_outro_win', lines: [
    { who: 'jihun', emote: '📱', text: '어? 진짜 올렸네… 반장님, 저희가 건물을 올렸어요!' },
    { who: 'kang', emote: '😤', text: '당연하지. 이 강철수가 누군데. …뭐, 너희도 아주 폐급은 아니었고.' },
    { who: 'narration', text: '— 첫 현장 완공. 다음은 골목 빌라 신축이다.' },
  ]},
  s1_outro_lose: { id: 's1_outro_lose', lines: [
    { who: 'kang', emote: '😤', text: '마감을 못 쳐? 이 자투리 땅 하나를?! …다시. 처음부터 다시 한다.' },
  ]},

  // ── S2 골목 빌라 — 밑바닥 (전환점) ──
  s2_intro: { id: 's2_intro', lines: [
    { who: 'narration', text: '골목 빌라 신축. 첫날부터 분위기가 심상치 않다.' },
    { who: 'kang', emote: '😤', text: '또 시작이군. 오늘은 기필코 굴린다. 윽박이든 뭐든.' },
    { who: 'taegyeong', emote: '😡', text: '…뭘 봐요. 또 소리나 지를 거면서. 나 같은 놈 또 자르려고.' },
    { who: 'madongtak', emote: '😏', text: '어이 강 반장~ 형~ 그 폐급들로 마감? 후배가 구경 좀 하자고. 1층은 무너뜨리기도 쉬운데.' },
    { who: 'kang', emote: '😤', text: '(이 악물고) …불도저 마동탁. 두고 봐라.' },
  ]},
  s2_outro_win: { id: 's2_outro_win', lines: [
    { who: 'kang', emote: '😤', text: '이겼는데… 왜 진 기분이지. 윽박만 했더니 태경이가 터질 뻔했어.' },
    { who: 'mansik', emote: '💬', text: '반장님, 솔직히 말해요? 소리만 지른다고 벽돌이 알아서 올라가는 거 아니더라고요.' },
    { who: 'kang', emote: '😤', text: '…알아. 안다고. (작게) 다음엔… 좀 다르게 해보지.' },
  ]},
  s2_outro_lose: { id: 's2_outro_lose', lines: [
    { who: 'taegyeong', emote: '😡', text: '거봐요. 이 반장도 똑같지. 갈구다가 다 엎어지는 거.' },
    { who: 'kang', emote: '😤', text: '…아니. 이번 건 내 잘못이야. 다시 간다. 이번엔 좀 다르게.' },
  ]},

  // ── S3 강변 첫 빌딩 — 팀 (피날레) ──
  s3_intro: { id: 's3_intro', lines: [
    { who: 'narration', text: '강변 첫 빌딩. 두 동을 동시에 올려야 하는 진짜 현장.' },
    { who: 'kang', emote: '😤', text: '봉구야, 무리하지 말고. 지훈이 너 그 유튜브로 배운 거 오늘 써먹어. 태경이 넌… 믿는다.' },
    { who: 'taegyeong', emote: '😡', text: '…반장님이 우리한테 "믿는다"는 말을 다 하네.' },
    { who: 'madongtak', emote: '😏', text: '형~ 폐급들 데리고 빌딩 두 동? 강변에서 삽질 구경 제대로 하겠네.' },
    { who: 'kang', emote: '😤', text: '마동탁. 잘 봐라. 이게 내 팀이다.' },
  ]},
  s3_outro_win: { id: 's3_outro_win', lines: [
    { who: 'taegyeong', emote: '😤', text: '이 반장은… 안 버리네. 반장님, 저 끝까지 갑니다.' },
    { who: 'kang', emote: '😤', text: '폐급 넷에 자투리 땅으로 시작해서… 강변에 빌딩을 두 동 올렸다. 봤냐 마동탁.' },
    { who: 'narration', text: '정 상무: "변두리 빌딩 하나 올렸군. 그럼 재개발 1구역으로 와. 못 하면 네 크루 다 끝이야." — Act 2에 계속' },
  ]},
  s3_outro_lose: { id: 's3_outro_lose', lines: [
    { who: 'kang', emote: '😤', text: '여기서 무너지면 다 끝이야. …크루들 데리고, 다시 올린다.' },
  ]},
};

export function getScript(id) { return (id && SCRIPTS_ACT1[id]) || null; }
```

- [ ] **Step 3: load-sanity** — `npm run type-check` → clean (data only). Commit:

```
git add src/story/characters.js src/story/script_act1.js
git commit -m "feat(story): Act 1 cutscene scripts + character table" -m "Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

# Task 3: `StoryScene.js` + `#story` overlay (DOM driver)

**Files:** Create `src/ui/StoryScene.js`; Modify `index.html`, `style.css`.

- [ ] **Step 1: `#story` overlay** — in `index.html`, after the `#result` overlay block and before the `#hire-toggle` button, add:

```html
  <div id="story" class="overlay hidden">
    <div class="story-box">
      <div id="story-portrait"></div>
      <div class="story-text-col">
        <div id="story-name"></div>
        <div id="story-text"></div>
      </div>
    </div>
    <div class="story-hint"><span><b>Space</b>/클릭 다음</span><span><b>Esc</b> 건너뛰기</span></div>
  </div>
```

- [ ] **Step 2: style** — append to `style.css`:

```css
#story { display: flex; flex-direction: column; justify-content: flex-end; align-items: center; padding-bottom: 8vh; background: rgba(0,0,0,.35); z-index: 12; }
.story-box { display: flex; gap: 16px; align-items: center; width: min(820px, 92vw); padding: 18px 22px;
  background: rgba(10,12,16,.94); border: 1px solid rgba(255,200,90,.45); border-radius: 16px; }
#story-portrait { flex: 0 0 auto; width: 76px; height: 76px; display: grid; place-items: center; font-size: 50px;
  background: rgba(255,200,90,.12); border-radius: 12px; }
.story-text-col { flex: 1; }
#story-name { color: #ffd24a; font-weight: 800; margin-bottom: 6px; }
#story-text { color: #f3f3f3; line-height: 1.6; }
.story-hint { margin-top: 10px; display: flex; gap: 18px; color: #cdd2da; font-size: 13px; }
.story-hint b { color: #ffd24a; }
```

- [ ] **Step 3: `src/ui/StoryScene.js`**:

```js
import { createRunner, current, advance, isDone } from '../logic/dialogue.js';
import { CHARACTERS } from '../story/characters.js';

// Static dialogue box (Phase B). Plays a linear script and calls onComplete() exactly once
// when it ends or is skipped. No camera/typewriter (those are Phase C). A null/empty script
// is a clean synchronous no-op so missing scripts never block.
export class StoryScene {
  constructor() {
    this.el = document.getElementById('story');
    this.portrait = document.getElementById('story-portrait');
    this.nameEl = document.getElementById('story-name');
    this.textEl = document.getElementById('story-text');
    this.runner = null;
    this._cb = null;
    this._keyHandler = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); this._advance(); }
      else if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); this._finish(); }
    };
  }

  get active() { return !!this.runner; }

  play(script, onComplete) {
    const cb = onComplete || (() => {});
    if (!script || !script.lines || !script.lines.length) { cb(); return; }
    this.runner = createRunner(script);
    this._cb = cb;
    this.el.classList.remove('hidden');
    this._render();
    window.addEventListener('keydown', this._keyHandler, true); // capture: beat Menu's Esc/keyR
    this.el.addEventListener('click', this._onClick = () => this._advance());
  }

  _render() {
    const line = current(this.runner);
    if (!line) { this._finish(); return; }
    const ch = CHARACTERS[line.who] || {};
    this.nameEl.textContent = line.name ?? ch.name ?? '';
    this.portrait.textContent = line.emote ?? ch.emote ?? '';
    this.textEl.textContent = line.text;
  }

  _advance() {
    if (!this.runner) return;
    advance(this.runner);
    if (isDone(this.runner)) this._finish();
    else this._render();
  }

  _finish() {
    if (!this.runner) return; // guard double-finish (skip + queued advance)
    this.runner = null;
    window.removeEventListener('keydown', this._keyHandler, true);
    if (this._onClick) { this.el.removeEventListener('click', this._onClick); this._onClick = null; }
    this.el.classList.add('hidden');
    const cb = this._cb; this._cb = null;
    cb();
  }
}
```

- [ ] **Step 4: verify** — `npm run type-check` → clean. (Wiring + visual check happen in Task 4.) Commit:

```
git add src/ui/StoryScene.js index.html style.css
git commit -m "feat(story): StoryScene dialogue-box overlay (static)" -m "Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

# Task 4: Wire intro/outro into `main.js` + HireMenu gate + e2e

**Files:** Modify `src/main.js`, `src/ui/HireMenu.js`, `e2e/story.spec.ts`.

- [ ] **Step 1: imports + instance** — in `src/main.js`, add near the other ui imports:
```js
import { StoryScene } from './ui/StoryScene.js';
import { getScript } from './story/script_act1.js';
```
In the static-setup block (after `const prompt = new ConfrontationPrompt();`), add:
```js
  const storyScene = new StoryScene();
  game.storyScene = storyScene;
  const SKIP_CUT = (() => { try { return new URLSearchParams(location.search).get('skipCut') === '1'; } catch (e) { return false; } })();
  const playCut = (id, done) => { if (SKIP_CUT) { done(); return; } storyScene.play(getScript(id), done); };
```

- [ ] **Step 2: intro before the loop** — in `startShift`, replace the tail (from `menuEl.classList.add('hidden');` through `game.start();`, INCLUDING the Phase-A placeholder toast line) with:
```js
    applyRetroToObject(game.scene, { snap: 160, affine: false });
    menuEl.classList.add('hidden');
    const begin = () => {
      hudEl.classList.remove('hidden');
      hireMenu.show();
      hireMenu.refresh();
      game.start();
    };
    if (game.mode === 'story' && stageConfig.introId) {
      game.render(); // paint one frame of the freshly-built world behind the intro box
      playCut(stageConfig.introId, begin);
    } else {
      begin();
    }
```
(Remove the old `if (game.mode === 'story' && stageConfig.title) showRewardToast(...)` placeholder line.)

- [ ] **Step 2b:** confirm `applyRetroToObject(...)` / `menuEl.classList.add('hidden')` aren't now duplicated — the block above REPLACES the prior tail, so there is exactly one of each.

- [ ] **Step 3: outro before the result** — replace the story branch of `onVerdict` so the outro plays first:
```js
  function onVerdict(verdict) {
    game.status = verdict; // freezes the sim (step early-returns); the loop still renders
    if (game.hireMenu) game.hireMenu.hide();
    if (game.mode === 'story') {
      const snapshot = {
        floorsBuilt: game.build.floorsBuilt, targetFloors: CONFIG.targetFloors, incidents: game.incidents,
        score: computeScore({ elapsed: game.elapsed, shiftSeconds: CONFIG.shiftSeconds, floorsBuilt: game.build.floorsBuilt, targetFloors: CONFIG.targetFloors, combo: game.combo, incidents: game.incidents }),
      };
      const stage = getStage(game.stageId);
      const nextId = nextStageId(game.stageId);
      recordResult(SAVE, game.stageId, verdict, 0, nextId);
      const outroId = verdict === 'win' ? stage.outroWinId : stage.outroLoseId;
      playCut(outroId, () => menu.showResult(verdict, { mode: 'story', result: snapshot, hasNext: verdict === 'win' && !!nextId }));
    } else {
      menu.showResult(verdict);
    }
  }
```

- [ ] **Step 4: HireMenu gate** — in `src/ui/HireMenu.js`, change both gates from `this.game.running` to `this.game.status === 'playing' && this.game.running` so the hire panel can't open during the intro/outro box (status≠'playing') or pause (running=false). Line 16:
```js
    this.toggle.addEventListener('click', () => { if (!(this.game.status === 'playing' && this.game.running)) return; this.setOpen(!this.open); });
```
Line 19:
```js
      if (e.code === 'KeyH' && this.game.status === 'playing' && this.game.running) this.setOpen(!this.open);
```

- [ ] **Step 5: e2e** — update `e2e/story.spec.ts` to assert the intro cutscene shows and is skippable into play, and add a fast path:
```ts
import { test, expect } from "@playwright/test";

test.describe("Tantrum Tower — Story Mode", () => {
  test("story intro cutscene shows, then Esc skips into the shift; 0 console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/index.html");
    await page.locator("#story-start-btn").click();
    await expect(page.locator("#story")).toBeVisible();          // intro box up
    await expect(page.locator("#story-text")).not.toBeEmpty();
    await page.keyboard.press("Escape");                          // skip the whole intro
    await expect(page.locator("#story")).toBeHidden();
    await expect(page.locator("#hud")).toBeVisible();             // shift began
    await page.waitForTimeout(800);
    expect(errors, errors.join("\n")).toHaveLength(0);
  });

  test("?skipCut=1 boots straight into the shift; 0 console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/index.html?skipCut=1");
    await page.locator("#story-start-btn").click();
    await expect(page.locator("#hud")).toBeVisible();
    await expect(page.locator("#story")).toBeHidden();
    await page.waitForTimeout(800);
    expect(errors, errors.join("\n")).toHaveLength(0);
  });
});
```

- [ ] **Step 6: verify** — `npm run type-check` (clean); `npm run test:e2e` → **5/5** (3 game.spec.ts + 2 story.spec.ts), 0 console errors; `npm test` (full, still 122). Manual: `npm run dev` → 스토리 시작 → intro dialogue reads with 강철수/봉구 portraits → Space advances → last line → shift starts → win → outro dialogue → result card → 다음 현장. Confirm `game.spec.ts` arcade still 3/3 (no story path touched).

- [ ] **Step 7: commit**

```
git add src/main.js src/ui/HireMenu.js e2e/story.spec.ts
git commit -m "feat(story): wire intro/outro cutscenes (static) + HireMenu status gate" -m "Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Self-Review (writing-plans checklist)

**1. Spec coverage (design §6 단계1 + §9):** linear runner → Task 1. character table → Task 2. Act 1 intro/outro scripts (3-beat arc, 마동탁 as toast/box-only, 정 상무 Act-2 hook line) → Task 2. static StoryScene box (portrait+name+text, advance/skip, onComplete-once, null=no-op) → Task 3. intro pre-`game.start()` + outro pre-`showResult` (sim frozen via status, loop renders) + `?skipCut` + HireMenu status gate → Task 4. Deferred (correctly): camera/typewriter/letterbox (Phase C/ST11), stars (B2/ST8), barks (B3/ST9-10), voice (Phase D). No gap for ST7.

**2. Placeholder scan:** the Phase-A `showRewardToast` placeholder is explicitly REMOVED in Task 4 Step 2. No TBD/TODO; all code complete; dialogue content is fully written (not "author later").

**3. Type/signature consistency:** `createRunner/current/advance/isDone` (Task 1) used by `StoryScene` (Task 3). `getScript(id)` (Task 2) called by `playCut` (Task 4). `CHARACTERS[who]` (Task 2) read by `StoryScene._render` (Task 3). `StoryScene.play(script, onComplete)` (Task 3) called via `playCut` in both `startShift` and `onVerdict` (Task 4). `getStage(stageId).outroWinId/outroLoseId` + `stageConfig.introId` are the StageDef fields from Phase A — consistent. `game.render()` exists on Game (Phase A confirmed).

**4. Arcade invariant:** every cutscene path is gated `game.mode === 'story'`; arcade `startShift(arcadeStage(...))` has `introId:null` → `begin()` directly; `onVerdict` arcade branch unchanged. `game.spec.ts` stays 0-edits (Task 4 Step 6 re-runs it).

**5. Lifecycle correctness:** intro runs while the loop is NOT started (sim can't advance); outro runs with `status=verdict` (step early-returns → sim frozen) while the loop still renders, then `showResult` stops it — matches the single-fire verdict latch (the latch already fired once to call `onVerdict`). StoryScene key handler uses capture + `stopImmediatePropagation` so Esc skips the box without also triggering Menu's pause/restart.
