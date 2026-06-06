# 호통 반장 — Story Mode (Act 1) 최종 설계서

**문서 버전:** FINAL v1.0 · **대상:** Tantrum Tower (호통 반장) · **범위:** Act 1 캠페인 (3 스테이지) + 4 증폭기(카메라 컷신 · 별점 · 캐릭터 음성 · 확장 대사/바크) **SPINE 위에 통합**

- **작성일:** 2026-06-05
- **상태:** 설계 완료 · 사용자 검토 대기 (구현 계획 전 게이트)
- **유형:** Tantrum Tower 신규 모드 — 커리어 캠페인 Story Mode (아케이드와 공존)
- **출처:** 2개 다중 에이전트 Workflow 패널 — ① 스파인 설계(13 에이전트: 감사5·설계5·검증2·합성1) ② 증폭기 통합(8 에이전트: 설계5·검증2·합성1) + 사용자 결정(2026-06-05)
- **확정 결정:** 3 스테이지(무관심→밑바닥→팀) · 4 증폭기 전부(카메라 컷신·별점·음성·확장 대사) · 아케이드 byte-identical 보존

이 문서는 잠긴(LOCKED) Story-Mode 스파인과 네 증폭기 제안서, 그리고 두 적대적 비평(현실주의 시퀀싱 + 위험/불변식 감사)을 **하나의 빌드 가능한 설계**로 병합한다. 모든 충돌은 결정적으로 해소했고, 감사의 P0/P1 완화책과 현실주의의 단계화(정적 박스 컷신 먼저 → 카메라는 별도 스토리)를 채택했다. 모든 게임 노출 텍스트는 한국어 막장-건설 코미디 톤이다.

---

## 1. 비전 · 스토리 (Act 1 비트)

### 1.1 한 문장
강등당한 에이스 반장 **강철수(호통 반장)**가 회사가 떠넘긴 **폐급 4인방**을 데리고, 윽박(bark)·비꼬기(taunt)·달래기(soothe)라는 양날의 검을 휘둘러 마감 전에 건물을 올리는 — 밑바닥에서 팀으로 가는 언더독 코미디.

### 1.2 핵심 루프 (아케이드와 동일, 변경 없음)
폐급 일꾼에게 **윽박/비꼬기**로 생산성을 쥐어짜면 출력은 오르지만 **빡침(rage)**이 쌓인다 → 60 사보타주 → 80 도주 → 95 폭동. **달래기**로 식히되, 너무 식히면 마감을 못 친다. 빡침 천장을 관리하며 마감 데드라인 안에 목표 층수를 올리고, AI 관리자를 고용해 손을 던다.

### 1.3 3비트 언더독 아크 (스테이지 = 난이도 변형 + 얇은 서사 래퍼)
- **S1 — 무관심(indifference).** "또 폐급만 골라서 떠넘겼네." 강철수는 이들을 사람 취급도 안 한다. 졸보들뿐이라 윽박이 안전 → 플레이어가 이동/윽박/달래기/빡침바를 배운다.
- **S2 — 밑바닥(rock-bottom).** 다혈질이 섞인다. 윽박만 고집하면 빡침이 천장을 치고 **폭동**이 터진다 → 게임이 플레이어를 **달래기로 강제 전환**시킨다. "소리만 지른다고 집이 올라가는 게 아니더라고." (아크의 전환점.)
- **S3 — 팀(team).** 크루가 버틴다. 온정이 쌓이고, 라이벌 **마동탁("불도저")**과의 사진 판정 마무리, 그리고 **정 상무**의 "재개발 1구역" 한마디로 Act 2 훅을 건다. "마동탁, 봤냐? 이게 내 팀이다."

### 1.4 라이벌
**마동탁("불도저", 윽박의 화신)** = **대사/토스트 전용, 3D 엔티티 없음.** 그의 모든 등장은 대화 박스(컷신) 또는 토스트(콤보 마일스톤·idle 비웃음)로만. 카메라가 그를 향하라는 지시(`focus:'madongtak'`)는 **항상 null로 해석되어 와이드 샷 + 박스 대사**가 된다. 엔티티 생성 없음. (불변식 #11 유지.)

---

## 2. 캐릭터 (네임드 바이블)

| charId | 이름(한국어) | 아키타입 | 이모지 | 정체성 한 줄 | 음성 pitch(rate) |
|---|---|---|---|---|---|
| `kang` | 강철수 (호통 반장) | — (foreman) | 😤 | 강등된 에이스. 자기혐오와 자존심 사이. 아크의 화자. | 0.96 |
| `bonggu` | 봉구 | dozer 졸보 | 💤 | 야간 알바로 늘 피곤. **달래기에 가장 잘 반응.** 러너 "5분만요". | 0.90 |
| `jihun` | 지훈 | phone 폰충 | 📱 | 신입. 몰래 유튜브로 독학. 윽박에 패닉. | 1.12 |
| `mansik` | 만식 | chatter 잡담러 | 💬 | 소문 반장. 잘 다루면 소문이 사기로 **좋게** 퍼짐. | 1.04 |
| `taegyeong` | 태경 | hothead 다혈질 | 😤/😡 | 부당 해고 트라우마, sens 2.0, **권위에 폭발**하지만 인정받으면 가장 충성. | 0.88 |
| `madongtak` | 마동탁 (불도저) | — (라이벌, 토스트 전용) | 😏 | 윽박의 화신. 3D 없음. | 0.80(옵션) |

**관리자(고용형, 기존 4종):** `veteran`(김 베테랑), `drill`(박 군기), `vibe`(이 인싸), `intern`(최 인턴) — 각자 `managerLine` 바크 풀만 가진다. 관리자는 body color 유지(워커와 달리 STATE_COLOR로 덮이지 않음).

**단일 진실 원천:** `src/story/characters.js`에 `CHARACTERS` 테이블(charId → {name, emote, who-alias})을 두고, 대사/바크/음성/로스터가 **전부 이 테이블을 참조**한다. 이름 문자열 중복 금지.

---

## 3. 스테이지 로드맵 (config 오버라이드)

`floorsPerBuilding`은 **3으로 고정**(불변식). 규모는 `targetBuildings`로만 스케일. `targetFloors = targetBuildings * 3`을 `applyStage`가 재유도. `workerCount = roster.length` 강제.

| 스테이지 | id | 제목 | base | 핵심 오버라이드 | 로스터 (archetypeId×이름) | 가르치는 것 |
|---|---|---|---|---|---|---|
| S1 | `s1` | 변두리 가설창고 | easy | targetBuildings:1 (→3층), shiftSeconds:200 | dozer 봉구, dozer (조연 졸보A), dozer (조연 졸보B), phone 지훈 | 이동/윽박/달래기/빡침바 (졸보뿐 → 윽박 안전) |
| S2 | `s2` | 골목 빌라 | normal | targetBuildings:1 (→3층), shiftSeconds:175 | dozer 봉구, hothead 태경, hothead (조연 다혈질), chatter 만식, phone 지훈 | 빡침 천장/도주/소문 → **달래기 강제 (전환점)** |
| S3 | `s3` | 강변 첫 빌딩 | hard | targetBuildings:2 (→6층), shiftSeconds:215 | dozer 봉구, phone 지훈, chatter 만식, hothead 태경, dozer (조연), hothead (조연) | 전체 종합 + Act 2 훅 |

> **로스터 = 정확한 아키타입 배치.** S1의 3 dozer는 한 명만 봉구(네임드), 둘은 조연 졸보. S3의 두 번째 dozer/hothead도 조연(네임드 없음). 네임드는 `name` 필드를 가지고, 조연은 `name:null`(또는 생략) → ConfrontationPrompt에서 아키타입 라벨로 폴백.

---

## 4. 아키텍처 (전체 모듈 맵: 스파인 + 증폭기)

범례: **[NEW-logic]** = `src/logic/` 또는 `src/story/` 순수, THREE-free·DOM-free·결정론(seeded mulberry32)·Vitest. **[NEW-ui]** = DOM/THREE 드라이버. **[NEW-data]** = 순수 데이터. **[MOD]** = 스파인 파일 수정.

### 4.1 신규 순수 로직 (THREE-free, DOM-free, 결정론)
| 파일 | 책임 (한 줄) |
|---|---|
| **[NEW-logic]** `src/logic/campaign.js` | ACT1 `StageDef[]`, `getStage(id)`, `nextStageId(id)`, `applyStage(config, stage)` = `applyDifficulty` 래핑 → 화이트리스트 오버라이드 → `targetFloors = targetBuildings*3` 재유도 → `workerCount = roster.length` 강제 → **roster 아키타입 목록을 config에 노출**(스폰이 읽도록, P1-6), 싱글톤 in-place. `arcadeStage(mode)` = 현행 `applyDifficulty(CONFIG, mode)`와 **바이트 동일** 출력. |
| **[NEW-logic]** `src/logic/stars.js` | `rateStage(result, goals) → 0..3` (순수, 스냅샷만 읽음, `CONFIG`·`evaluate()` 미접근), `STAR_GOALS` 테이블, `DEFAULT_STAR_GOAL`, `goalsForStage(id)`, `starGlyphs(n) → '⭐⭐⭐☆'`. |
| **[NEW-logic]** `src/logic/progress.js` | `SaveV2` 버전 영속화, `migrate()`(v1→v2 stars graft, garbage→null), `defaultSave()`, `loadProgress()`(try/catch→defaultSave), `saveProgress()`(try/catch no-throw), `recordResult()`/`recordStars()`(best-of). KEY `'tantrum-progress'`. |
| **[NEW-logic]** `src/logic/dialogue.js` | 선형 커서 러너: `createRunner(script)`, `current(r)`, `advance(r)`, `isDone(r)`. 인덱스 전용 순수. |
| **[NEW-logic]** `src/logic/barks.js` | `pickBark(data, charId, trigger, rng, lastIdx) → variant|null` (seeded, back-to-back 금지), `barkText(v)`, `barkVoice(v)`. **RNG 소비는 picker 호출 1곳에서만** (P1-2). |
| **[NEW-logic]** `src/logic/seeds.js` | `SEED_OFFSET = { props:555, skyline:999, events:777, stage:1009, bark:1301 }` (기존 매직넘버 통합 + 신규). |
| **[NEW-logic]** `src/logic/voiceManifest.js` | `VOICE_MANIFEST_BY_ID`(빈 기본값), `VOICE_CHARS`(pitch), `voiceRate(charId)`, `resolveVoice(voiceId, manifest, chars)`(순수 결정 함수, fetch 없음). |

### 4.2 신규 데이터 + UI
| 파일 | 책임 |
|---|---|
| **[NEW-data]** `src/story/characters.js` | `CHARACTERS` 단일 진실 테이블. |
| **[NEW-data]** `src/story/script_act1.js` | 컷신 대사 데이터: `s1_intro`/`s2_intro`/`s3_intro`, `*_outro_win`/`*_outro_lose`. 줄은 `cam?`/`voiceId?` 보유 가능. |
| **[NEW-data]** `src/story/barks_act1.js` | 리액티브 바크 `BARKS[charId][trigger] = variant[]`. ~150줄. |
| **[NEW-ui]** `src/ui/StoryScene.js` | 대화 박스 DOM 드라이버: 타자기, 레터박스 토글, advance/skip 입력, 줄당 사이드이펙트(카메라 비트 요청 → `game.diorama`, 음성 요청 → `game.audio.playVoice`). `#story` 오버레이 소유. **단계1에서는 정적 박스로만 동작(카메라 없음).** |
| **[NEW-ui]** `src/core/CutsceneController.js` | (단계2) 라이프사이클 소유자: `play(scriptId, {kind, onComplete})` → `status='cutscene'` 설정, `StoryScene` + 카메라 비트 구동, 완료/스킵 시 status·카메라 복원. `update(dt, g)`를 RAF 루프가 호출. **최대 위험 격리 지점.** |
| **[NEW-ui]** `src/ui/BarkLine.js` | `#bark` DOM(+옵션 음성) 드라이버. |

### 4.3 수정 스파인 파일
| 파일 | 변경 |
|---|---|
| **[MOD]** `src/core/Game.js` | (단계2) `this.cutscene = null` 추가; RAF 루프에서 `this.step?.()` **다음**에 `if (this.cutscene) this.cutscene.update(dt, this);` 한 줄 추가. `'cutscene'`를 비-playing status로 인식(추가 로직 없음 — step의 `!=='playing'` 가드가 이미 freeze). **`start()`/`stop()` 구조·verdict 로직 무변경** (P0-3). |
| **[MOD]** `src/main.js` | `startGame(mode)` → `startShift(stageConfig)`; arcade = `arcadeStage(mode)` 바이트 동일; `buildWorld` 로스터 훅(`wk.charName`/`wk.charId`); **VERDICT LATCH**(step 마지막 줄, `g._verdictLatched` 플래그); 별점 컴퓨트 + `recordResult`; 바크 와이어링; story 이벤트 seed `+SEED_OFFSET.stage`; `CutsceneController`/`StoryScene`/`BarkLine` 인스턴스화; `resolveFocus`/`SKIP_CUT`/`FAST_CUT` 파싱; 엔티티 freeze 플래그. |
| **[MOD]** `src/core/Game.js`(엔티티 경유) | — (아래 Worker/Manager 참조) |
| **[MOD]** `src/entities/Worker.js` | (단계2) `update(dt)` 상단에 `if (this.game.status === 'cutscene') { this.mixer?.update(dt); return; }` — `stepWorker`·locomotion·riot-bob 동결 (P2). |
| **[MOD]** `src/entities/Manager.js` | (단계2) 동일 cutscene 가드. (단계1·바크) `_act` 성공 분기에서 `game.onManagerBark?.(archetypeId, target)` 콜백 1회 (import 추가 없음). |
| **[MOD]** `src/ui/Menu.js` | `showResult(status, extra={})`: **`game.stop()` 분리** (P0-1). 새 `renderResult(status, extra)`는 DOM만 그림(stop 없음); story 분기에서 `#result-stars`(`starGlyphs`) + `#result-next` 표시; arcade 분기는 현행 live-`g` 컴퓨트 유지. `stop()` 호출은 호출자(스토리: 아웃트로 onComplete 끝 / 아케이드: showResult 끝)가 정확히 1회 소유. |
| **[MOD]** `src/ui/ConfrontationPrompt.js` | `#confront-name = w.charName ?? getArchetype(...).label`. 바크 로직 없음(토스트/`#bark` 경유). |
| **[MOD]** `src/logic/archetypes.js` | 선택적 `name` 폴백 필드 추가; 수치 튜닝 무변경. |
| **[MOD]** `src/audio/AudioManager.js` | `playVoice(voiceId, opts)` + `_loadVoiceClip`(선언된 URL만 fetch — P1-3) + `_voiceFallback`; `VOICE_MANIFEST_BY_ID`/`VOICE_CHARS`/`this.voiceClips=new Map()`. **기존 `VOICE_MANIFEST`/`this.voice`/`_playVoice`/`shout` 무수정**(아케이드 경로). |
| **[MOD]** `src/logic/spawn.js` | `spawnWorkers(seed, count, archetypeIds?)` — 선택적 아키타입 목록을 받아 RNG 대신 그것으로 배치 (P1-6). `archetypeIds` 없으면 현행 RNG 동작(아케이드 바이트 동일). |
| **[MOD]** `index.html` | `#menu` 부팅 가시 유지 + `#story-start-btn`('스토리 시작')만 추가; `#story` 오버레이(z≥12, `.story-bar-top/bottom`/`#story-box`/`#story-name`/`#story-text`/`#story-portrait`/`#story-hint`/`#story-skip`); `#result-stars`+`#result-next` (`#result` 내부); `#bark`(`#confront` 내부). `#difficulty`/`#start-btn` 무변경. |
| **[MOD]** `style.css` | `.panel`/`.btn-primary` 골드 토큰 재사용; `.story-bar`/`#story-box`/`#bark`/`.result-stars` 추가. **모든 신규 모션은 `body.reduced-motion` 게이트.** |

---

## 5. 데이터 계약 (병합·일관)

```js
// ── 대사 줄: 스파인 base + A(cam) + C(voiceId) ──
DlgLine = {
  who:    'kang'|'bonggu'|'jihun'|'mansik'|'taegyeong'|'madongtak'|'narration',
  name?:  string,        // 표시 이름 오버라이드; 없으면 CHARACTERS[who].name
  text:   string,        // 한국어, 막장 톤
  emote?: '💤'|'📱'|'💬'|'😤'|'😡'|'😏'|...,
  cam?:   CamBeat,       // A: 이 줄의 카메라 지시 (없으면 직전 프레이밍 유지)
  voiceId?: string,      // C: VOICE_MANIFEST_BY_ID 키 (없으면 무음 — 기본 안전)
}

// ── A: 카메라 비트 (데이터 전용; CutsceneController가 해석) ──
CamBeat = {
  focus:  'kang'|'bonggu'|'jihun'|'mansik'|'taegyeong'|'madongtak'|'self'|null, // null=overseer
  push?:  0.0..1.0,      // pushIn 강도 → 초로 매핑
  shake?: [amp, secs],   // 줄 시작 시 1회 흔들림
  holdMs?: number,       // 자동 진행 전 체류(ms)
  auto?:  boolean,       // true=타자완료+holdMs 후 자동; false=입력 대기. reduced-motion이면 강제 false (P3)
}
// focus:'madongtak'는 항상 null로 귀착(3D 엔티티 없음) → 와이드 + 박스 대사.

DlgScript = { id: string, lines: DlgLine[] }

// ── 스파인 StageDef + B(starGoals) ──
StageDef = {
  id, order, title,                          // title: 한국어
  base: 'easy'|'normal'|'hard',
  overrides: {                               // 화이트리스트 ONLY — floorsPerBuilding 제외
    shiftSeconds?, targetBuildings?, workerCount?, rageDecayPerSec?, slackMult?,
    startFunds?, floorReward?, eventBadMult?, eventGoodMult?, firstDelaySec?,
  },
  roster: { kind:'fixed', members: [{ archetypeId, name }] },  // name:null = 조연
  starGoals: StarGoal,                       // B (campaign이 stars 테이블에서 합성하거나 직접 보유)
  introId, outroWinId, outroLoseId, nextStageId,
}

// ── B: StarGoal (stars.js 소유; 1★ 암묵, 2★/3★ 임계) ──
StarGoal = {
  two:   { timeRatio: number, maxIncidents: number, minScore?: number },
  three: { maxIncidents: number, minCombo: number, minScore?: number },
}

// ── B: 검증-시점 동결 스냅샷 (래치가 추출) ──
StageResult = {
  verdict: 'win'|'defeat',
  floorsBuilt, targetFloors,   // CONFIG를 검증 시점에 값으로 동결 (경계 넘어 재읽기 불가)
  elapsed, shiftSeconds,
  incidents, combo, crewRemaining,
  score,                       // computeScore(...) 결과, 래치에서 1회 유도
}

// ── B: SaveV1 → SaveV2 (마이그레이션) ──
SaveV1 = { v:1, currentStageId, stages:{ [id]: 'locked'|'unlocked'|'cleared' } }
SaveV2 = { v:2, currentStageId, stages:{ [id]: ... }, stars:{ [id]: 0|1|2|3 } }  // best-ever

// ── D: 리액티브 바크 ──
BarkTrigger = 'idle'|'barkReact'|'tauntReact'|'sootheReact'|'nearFlee'|'riot'|'managerLine'|'comboMilestone'
BarkData = { [charId]: { [t in BarkTrigger]?: (string | {text, voiceId?})[] } }  // _default 안전망 포함

// ── C: 음성 매니페스트 (빈 기본값으로 출시) ──
VOICE_MANIFEST_BY_ID = {
  // 'kang_s1_intro': { file:'kang/s1_intro_01', formats:['ogg'], charId:'kang' },  // 선언된 formats만 fetch
}
VOICE_CHARS = { kang:{rate:0.96}, bonggu:{rate:0.90}, jihun:{rate:1.12}, mansik:{rate:1.04}, taegyeong:{rate:0.88}, madongtak:{rate:0.80} }
```

**일관성 검사:** `DlgLine.who` ⊇ `BarkData` charId ⊇ `VOICE_CHARS` charId ⊇ 로스터 네임드 — 전부 `CHARACTERS` 참조. `StageDef.starGoals.minScore`는 옵션이며 Act1에선 미사용(score 게이트는 쓰지 않고 primitive로 판정). `SaveV2.stars[id]`는 `Math.max(prev, stars)`로만 기록.

---

## 6. 컷신 라이프사이클 (방어적 설계 — 최대 위험 표면)

### 6.0 단계화 결정 (현실주의 채택 — 하드 출시 경계)
컷신을 **두 스토리로 분리**한다. 이것이 최고 레버리지 위험 감축이다:

- **단계1 (ST7) — 정적 대화 박스.** `StoryScene`가 인트로/아웃트로를 **정적 DOM 박스 + 정지 overseer 카메라**로 재생. **`status='cutscene'`도, loop-alive도 불필요** — 카메라 애니메이션이 없으므로. 이는 스파인의 원래 "카메라 0, 정적 DOM" 베이스라인이자 a11y 베이스라인과 동일. 여기서 풀 스토리·150 바크·별점·음성까지 **감정적으로 완결된 출시 가능 Story Mode**가 나온다. P0-1/P1-cutscene-window/P2를 전부 우회.
- **단계2 (ST8) — 카메라 시네마틱.** *이제야* `status='cutscene'` + loop-alive + `CutsceneController`가 줄당 `pushIn`/`shake` 구동. 이 시점엔 verdict 래치가 경화(ST1)되고, `showResult`/`stop()` 분리(P0-1)가 끝나고, 엔티티 freeze(P2)가 의도적으로 결정됨. 카메라는 검증된 토대 위의 순수 폴리시 → 게이트 회귀 시 단계1을 출시하고 단계2만 고친다.

### 6.1 핵심 원리 (단계2)
> **`status === 'cutscene'` = RAF는 계속 렌더링, `game.step`은 상단에서 early-return(`'menu'`/`'win'`/`'defeat'`와 동일), 카메라·타자기·음성·레터박스는 `CutsceneController.update(dt)`가 구동(`game.step` 아님).**

- **RAF 유지 ≠ stop().** `stop()`은 `running=false`로 RAF를 죽인다(Game.js:61,71) — 일시정지엔 맞지만 컷신엔 치명. **컷신은 절대 `stop()`을 쓰지 않는다.** loop는 살아있고, sim은 `step`의 `status!=='playing'` 가드로 동결(main.js:296, 이미 존재).
- **카메라 무료 동작.** `diorama.update(dt)`는 `game.systems` 루프에서 status 무관하게 호출(Game.js:63). 컷신 중 카메라가 lerp/shake. **루프 변경 불필요 — 한 줄(`this.cutscene?.update(dt)`)만 추가.**

### 6.2 동결 vs 가동 표 (계약)
| 서브시스템 | 메커니즘 | 컷신 중 |
|---|---|---|
| `g.elapsed`/생산/이벤트/경제/빡침/전술/incident/combo | step 내부(가드 뒤) | **동결** |
| verdict(`evaluate`) | step 마지막 줄, `status==='playing' && !_verdictLatched` 게이트 | **동결** (컷신 중 발화 불가) |
| 카메라(`diorama.update`) | `game.systems`, 무게이트 | **가동** |
| `CutsceneController` | RAF가 호출, `status==='cutscene'` 셀프게이트 | **가동** (타자기·hold·레터박스) |
| **워커/관리자 locomotion·stepWorker·riot-bob** | 엔티티 `update`, `game.systems` | **동결** — Worker/Manager.update 상단 cutscene 가드 (P2) |
| HUD | `game.systems`, 무게이트 | 가동하나 StoryScene이 숨김; 동결값이라 정적 |
| 렌더링 | `this.render()` | **가동** |

> **P2 결정(엔티티 동결):** "frozen" 컷신에서 워커가 계속 걷고 까딱이면 jank. Worker/Manager `update(dt)` 상단에 `if (game.status==='cutscene') { this.mixer?.update(dt); return; }` 추가 — locomotion·stepWorker·`performance.now()` riot-bob 전부 동결, glTF idle(있다면)만 허용. **이는 Worker.js/Manager.js를 건드린다 — "신규 2파일 + 2줄 훅" 주장은 정정**: 카메라 단계는 엔티티 2줄 가드도 포함한다.

### 6.3 verdict 래치 (이중발화 방지, P0-1·P0-3·P1 통합)
**래치는 `Game.js`로 옮기지 않는다.** `game.step`의 **마지막 줄**에, 구조적 단일발화 플래그로 둔다 (P0-3):

```js
// game.step 본문 맨 끝 (status!=='playing'이면 상단 가드에서 이미 return → 컷신/일시정지 중 도달 불가):
if (verdict !== 'playing' && g.status === 'playing' && !g._verdictLatched) {
  g._verdictLatched = true;                 // ← 구조적 단일발화 (순서 의존 X)
  onVerdict(verdict);                        // main.js 소유
}
// startShift에서 g._verdictLatched = false 리셋.
```

`onVerdict(verdict)` (main.js, 단계2 카메라 경로):
```js
function onVerdict(verdict) {
  g.status = verdict;                        // step 다음 프레임 셀프 동결
  g.hireMenu?.hide();
  // ── 별점: 검증 시점 CONFIG로 스냅샷 동결 (다음 스테이지 applyStage 이전) ──
  const result = snapshotResult(g, verdict); // floorsBuilt/targetFloors/elapsed/shiftSeconds/incidents/combo/score(computeScore 1회)
  let stars = 0;
  try {
    if (g.mode === 'story' && g.stageId) {
      stars = rateStage(result, goalsForStage(g.stageId));
      recordResult(g.stageId, verdict, stars);   // SaveV2 best-of, win이면 nextStage unlock
    }
  } catch (e) { /* 저장 실패가 status를 'cutscene'에 가두지 않게 — finally 없음, stars=0 폴백 */ }
  // ── 아웃트로 컷신 → 끝나면 결과 ──
  const stage = getStage(g.stageId);
  const outroId = verdict === 'win' ? stage.outroWinId : stage.outroLoseId;
  g.status = 'cutscene';                      // 루프 살아있음 → 카메라 가동, 래치 게이트 dormant
  storyScene.play(outroId, { kind:'outro', onComplete: () => {
    g.status = verdict;                       // Menu/KeyR용 터미널 status 복원
    menu.renderResult(verdict, { result, stars }); // DOM만
    g.stop();                                 // ← stop()은 정확히 여기서 1회 (P0-1)
  }});
}
```

**삼중 단일발화 보증:** (1) `_verdictLatched` 플래그 — 순서/재정렬 불변. (2) `onVerdict`가 즉시 `status='cutscene'` → step 가드가 다음 프레임 재진입 차단. (3) `storyScene.finish()`의 `_done` 가드 → skip+end 경쟁에도 `onComplete` 정확히 1회. **저장은 try/catch로 감싸 status를 `'cutscene'`에 영구 가두지 않음** (P1 완화).

> **단계1(정적 박스) 경로:** `status='cutscene'` 불필요. `onVerdict`가 아웃트로를 정적 박스로 재생(loop 동결 또는 잠깐 입력 차단)하고, `onComplete`에서 `renderResult` + `stop()`. P0-1/window/P2를 전부 우회.

### 6.4 인트로 (게임플레이 전)
```js
function startShift(stageConfig) {
  applyStage(CONFIG, stageConfig);           // 싱글톤 in-place
  // ...elapsed/build/combo/economy 리셋, buildWorld(로스터 아키타입으로 스폰 — §10)...
  g._verdictLatched = false;
  g.start();                                 // 루프 ALIVE (단계2). 아직 'playing' 아님.
  g.status = 'cutscene';                     // step 동결, 카메라 가동
  storyScene.play(stageConfig.introId, { kind:'intro', onComplete: () => {
    g.status = 'playing';                     // 게임플레이/경제/이벤트/verdict 가동
    hudEl.classList.remove('hidden');
    g.hireMenu?.show();
    g.input?.clearTactics();                  // 컷신 중 큐된 전술 플러시 (팬텀 윽박 방지)
  }});
}
// 인트로 없음/?skipCut → storyScene.play가 즉시 동기 finish() → 'playing'으로 매끄럽게 낙하.
// 아케이드: arcadeStage → introId:null → 'cutscene' 미진입 → menu→playing→win/defeat 동일.
```

### 6.5 레터박스 · 타자기 · 스킵 (DOM, reduced-motion)
- **레터박스:** `.story-bar-top/bottom`, CSS `transform: translateY` 슬라이드. `body.reduced-motion`이면 `transition:none` → **스냅(프레이밍 유지, 모션 제거)**.
- **타자기:** 45cps. `SETTINGS.reducedMotion`이면 **전문 즉시 표시**. 클릭/Space 타이핑 중 → 전문 스냅; 완료 후 → `advance()`.
- **스킵:** `#story-skip` 버튼 + 컷신 중 Esc(StoryScene 리스너 소유, play→finish 추가/제거). `Menu`의 Esc는 `status==='playing'` 게이트(Menu.js:19)라 컷신 중 미발화 → 충돌 없음. StoryScene 키 리스너는 `stopImmediatePropagation()`으로 전환 프레임 이중전달 방지 (P1-5).
- **자동진행 + reduced-motion:** **reduced-motion이면 `cam.auto` 무시하고 전 줄 수동진행 강제** (P3) — `aria-live="polite"` 클로버링 방지. (A §2.4 vs Integration §3 충돌을 이렇게 해소.)

### 6.6 a11y 정직한 주장 (P3)
reduced-motion 컷신 = **모션 없는 정적 풀텍스트 한국어 박스 + 정지 overseer + 정적 레터박스, 클릭 진행, Esc/버튼 스킵.** 스파인 베이스라인과 **"모션 없음"으로 동등**(정적 레터박스 chrome은 추가되나 vestibular 트리거 아님). "베이스라인과 구별 불가"라는 과장은 **"모션 없음; 정적 레터박스 허용"으로 다운그레이드.** `pushIn`/`shake`는 이미 `DioramaCamera.js:20,29`에서 reduced-motion early-return → 카메라는 어떤 경로로도 안 움직임.

---

## 7. 별점 (Star Rating)

### 7.1 임계 (stars.js, primitive 기반 — score 게이트 아님)
1★ = 클리어(win). 2★/3★는 `timeLeftRatio`·`incidents`·`combo`로 판정(score는 표시만, 게이트 X — 경제 튜닝과 디커플).

```js
STAR_GOALS = {
  s1: { two:{ timeRatio:0.25, maxIncidents:1 }, three:{ maxIncidents:0, minCombo:3 } }, // 졸보뿐, 관대
  s2: { two:{ timeRatio:0.20, maxIncidents:2 }, three:{ maxIncidents:0, minCombo:4 } }, // 달래기 전환, 무사고 보상
  s3: { two:{ timeRatio:0.18, maxIncidents:2 }, three:{ maxIncidents:0, minCombo:5 } }, // 최타이트
};
DEFAULT_STAR_GOAL = { two:{ timeRatio:0.25, maxIncidents:1 }, three:{ maxIncidents:0, minCombo:3 } }; // 아케이드/미지 id
```
- `timeLeftRatio = max(0, (shiftSeconds - elapsed) / shiftSeconds)`.
- **3★ = `incidents===0 && combo>=N`** (N: 3→4→5) — "사고 한 건 없이, 반장이 리듬을 안 놓쳤다"는 숙련 판타지.
- ST6 밸런스 패스에서 `difficulty.js`와 함께 튜닝.

### 7.2 `rateStage` (순수·총함수·단조)
0★=비클리어, 1★=클리어, 2★=클리어+시간쿠션+저사고, 3★=2★+무사고+콤보. `null`/`NaN` 입력→0(throw 없음). 3★⟹2★⟹1★ 단조. `evaluate()`/`computeScore` 미수정(소비만).

### 7.3 UI (`#result-stars`, 색맹 안전)
글리프 채움(★/☆) **+ 숫자 카운트(`3 / 3`) + `aria-label`** — 색(hue)에 의존 안 함, 그레이스케일 동작. `hidden` 기본 + **story+win에서만** 표시 → 아케이드 `#result` 바이트 동일. 막장 플레이버:
| ★ | 문구 |
|---|---|
| 1 | 완공은 했다… 했으면 됐지 뭐. |
| 2 | 깔끔하네. 소장이 슬쩍 쳐다봤다. |
| 3 | 무사고에 손발까지 척척. 반장 인정. |
(패배 화면은 별점 행 숨김, `💥 현장 붕괴` 유지.)

### 7.4 영속화 (SaveV1→V2)
**ST2에서 SaveV2 직접 출시** — v1→v2 마이그레이션은 **방어 전용**(합성 fixture로만 테스트, 실 v1 없음). `loadProgress`는 `JSON.parse`를 try/catch로 감싸 garbage/truncated→`defaultSave()` (settings.js:4 패턴). `recordStars`는 best-of(`Math.max`), 패배는 0 기록(무해). `migrate`는 v2 stars도 매번 0..3 정수 강제.

---

## 8. 음성 (Voice / TTS)

### 8.1 시그니처: `AudioManager.playVoice(voiceId, opts)`
기존 버퍼캐시 seam 확장: `_loadVoiceClip` = `loadPack` 패턴(fetch→`res.ok`→`decodeAudioData`, try/catch→null). **per-character pitch** = `opts.pitch ?? voiceRate(charId)` → 기존 `_playBuffer(buf, gain, rate)`로 전달. `this.master` gain 경유 → mute/volume 무료 존중. null-sentinel 캐시 → 실패/부재 클립 최대 1회 fetch.

### 8.2 **P1-3 — 404 소음 0 (포맷 추측 fetch 금지)**
**`['ogg','mp3']` 추측 fetch 루프 거부.** 매니페스트 엔트리가 **존재 포맷을 선언**(`formats:['ogg']` 또는 전체 URL 배열), `_loadVoiceClip`은 **선언된 URL만 fetch** — `loadPack`의 present-only 규율 미러. 단일 포맷만 커밋해도 404 0 → `game.spec.ts`/`story.spec.ts` "0 console error" 유지. 빈 매니페스트(기본) → fetch 0.

### 8.3 음성 부여 줄 (전 ~150줄 아님 — 고레버리지 ~22–25클립)
- **Tier1 (컷신 핵심 비트, ~10):** `kang_s1_intro`, `s1_outro_win_kang`, `bonggu_intro`, `s2_rockbottom_kang`, `taegyeong_explode`, `s2_outro_win_kang`, `mansik_spread_good`, `jihun_levelup`, `s3_win_kang`, `s3_hook_kang`.
- **Tier2 (시그니처 바크, ~12–15):** 봉구 `sootheReact`/`idle`(5분만요), 지훈 `barkReact`(패닉), 만식 `idle`(소문), 태경 `barkReact`/`nearFlee`/`riot`(전환 비트), 강철수 콤보-하이프 1.
- **나머지 ~130줄 = 텍스트 전용**(voiceId 없음) → 음성 0개여도 완전 기능.

### 8.4 자산/라이선스 계획 (build-free, CC0/MIT only)
- **생성기:** MeloTTS-Korean (MIT). 단일 KR 화자 + **`playbackRate`로 캐릭터 차별화**(6 캐릭터, 1 보이스). edge-tts/Azure/CC-BY-NC **금지**.
- **오프라인 생성**(dev 머신): `tts_to_file(text, sid, f"{stem}.wav", speed=...)` → ffmpeg로 `.ogg`(+선택 `.mp3`) mono 22050 ≤150KB. `assets/voice/<char>/` 하위폴더.
- **활성화**(코드변경 0, `WORKER_MODEL_URL=null` 패턴): 파일 드롭 + `VOICE_MANIFEST_BY_ID` 줄 주석해제(+`formats` 선언). 부재/주석 id → fetch 0.
- **문서:** `docs/assets-acquisition.md`(기존 §2 확장, 경로는 `docs/assets-acquisition.md` — 코드 주석의 `docs/superpowers/...`는 기존 오기, 새 텍스트에 전파 금지), `assets/CREDITS.md`/`assets/voice/README.md` Voice 섹션 추가(MeloTTS MIT, gen-output 무 per-clip license, 빈 출시 시 무음/텍스트 폴백 명시).

---

## 9. 대사 & 바크 (Expanded Dialogue, ~150줄)

### 9.1 바크 ≠ 대화 러너
컷신은 선형 커서(`dialogue.js`), 바크는 키 조회(`barks.js`). 별도 모듈. 같은 *어휘*(CHARACTERS) 공유, *제어흐름* 미공유. 컷신이 "리액션" 비트에 `BARKS.taegyeong.nearFlee[0]`를 verbatim 재사용 가능(단일 진실).

### 9.2 seeded 픽커 `pickBark` (P1-2)
mulberry32 전용 스트림 `g._barkRng`(seed `+SEED_OFFSET.bark`, 세션별 재시드). **RNG 소비는 `pickBark` 호출 1곳에서만** — pre-gate(idle 확률 등)에서 draw 금지(소비 순서가 cooldown 타이밍에 의존하면 리플레이 발산). idle 확률은 `pickBark` 내부로 이동하거나 제거. back-to-back 금지 = 충돌 시 `(i+1)%len` 1회 deterministic 범프(정확히 draw 1회/픽).

**스트림 격리 불변식:** `_barkRng`는 `_eventRng`/spawn rng와 **별 인스턴스** → 바크 발화 수가 이벤트/스폰 시퀀스에 영향 0. Vitest로 증명(바크 on vs no-op에서 이벤트 시퀀스·층수 동일).

### 9.3 surfacing (Korean-canvas 오버헤드 0)
- **`#bark`** (전용 DOM, `#confront` 내부) = "내가 마주한 워커가 방금 말함" — 타겟 트리거(barkReact/tauntReact/sootheReact/nearFlee). 워커 `CanvasTexture`에 **절대 안 그림**(불변식).
- **토스트**(`makeToastChannel`) = "현장 건너편에서 외침" — riot/comboMilestone/오프스크린 managerLine/마동탁. 이중 출력 없음.
- **`BarkLine.show(variant, charId, hold)`** = 텍스트 + 옵션 `audio.playVoice?.(voiceId, pitch)`(C 없으면 옵셔널체이닝 no-op). `body.reduced-motion`이면 페이드 없음(CSS).

### 9.4 game.step 와이어링 (8 트리거, throttle, 결정론)
- **쿨다운:** 워커당 `BARK_COOLDOWN`(2.5s), `g._barkCooldown` Map, step에서 dt 감소. riot/nearFlee는 1회 force-bypass.
- **8 사이트:** barkReact/tauntReact/sootheReact(전술 적용 블록, target=prompt.current → `#bark`); nearFlee(`rage>=flee` 상승엣지 래치, force, 오프스크린이면 토스트); riot(`justRiotted`, force, 토스트); idle(slacking 진입 엣지, 강 throttle, 확률은 pickBark 내부); managerLine(`Manager._act` 성공 → `game.onManagerBark` 콜백, 매니저 charId 키, 토스트); comboMilestone({3,6,10,15} 교차, kang/dongtak 교대, 토스트).
- **전부 step 내부 → `status!=='playing'`이면 동결** → 컷신/일시정지 중 바크 발화 불가(A와 클린 합성). verdict 래치 *이전* 발화, status 플립 후 다음 프레임 정지.

### 9.5 콘텐츠 배분 (~150줄)
강철수 ~12(self-talk+hype), 봉구 ~15, 지훈 ~14, 만식 ~14, 태경 ~15(nearFlee/riot 풀 최심 — S2 비트), 조연 버킷(dozer/phone/chatter/hothead) ~24, 매니저 4종 각 3, 마동탁 ~7(idle/comboMilestone), `_default` ~6. 톤: 블루칼라 막장, 비속어 노골 금지, **지친-언더독** 유머. 음성 서브셋 ~24(전 riot/nearFlee + kang 콤보 + 캐릭터별 시그니처).

### 9.6 대표 샘플
```
강철수 comboMilestone: '그래, 이 맛이지! 폐급도 조지면 일을 한다!'
봉구 sootheReact:      '헤헤... 반장님이 그렇게까지 말하시면, 딱 5분만 더 갈게요.'
봉구 idle:             '5분만요... 진짜 딱 5분만 눈 붙이고...'
지훈 barkReact:        '아 잠시만요! 지금 유튜브로 그거 어떻게 하는지 보고 있었단 말이에요!'
만식 tauntReact:       '반장님 그거 아세요? 옆 현장은 새참 두 번 준대요. 두 번!'
태경 barkReact:        '아, 왜! 또! 나만! 소리 지른다고 벽돌이 알아서 올라갑니까!'
태경 nearFlee(voiced): { text:'한 번만 더 건드리면 진짜 나갑니다. ...나 또 잘리는 거 아니죠?', voiceId:'taegyeong_flee_1' }
태경 riot(voiced):     { text:'에이 모르겠다! 이딴 현장 내가 못 해먹어, 다 엎어!', voiceId:'taegyeong_riot_1' }
박 군기 managerLine:   '군기가 빠졌어! 반장님 손 안 가게 똑바로 못 서?!'
최 인턴 managerLine:   '어... 이렇게 하는 거 맞죠? 맞을 거예요. 아마.'
이 인싸 managerLine:   '자자~ 빡치지 말고~ 우리 이거 끝나고 치맥 한잔?'
마동탁 comboMilestone: '강철수 저 폐급들 데리고 콤보를 쌓네? 불도저 앞에서 삽질이 제법이야. 쯧.'
```

### 9.7 컷신 데이터 샘플 (S2 인트로, cam 시연)
```js
SCRIPTS_ACT1['s2_intro'] = { id:'s2_intro', lines:[
  { who:'narration', text:'골목 빌라 현장. 첫날부터 분위기가 심상치 않다.',
    cam:{ focus:null, holdMs:1600, auto:true } },
  { who:'kang', emote:'😤', text:'또 시작이군. 이 폐급들, 오늘은 기필코 굴린다.',
    cam:{ focus:'kang', push:0.5, holdMs:2000, auto:false } },
  { who:'taegyeong', emote:'😡', text:'…뭘 봐요. 또 소리나 지를 거면서.',
    cam:{ focus:'taegyeong', push:0.8, holdMs:2200, auto:false } },
  { who:'madongtak', emote:'😏', text:'어이 강 반장~ 그 폐급들로 마감? 구경 좀 하자고.',
    cam:{ focus:null, shake:[0.25,0.3], holdMs:2400, auto:false } },  // 라이벌=엔티티 없음 → overseer + 책상쾅 흔들림
  { who:'kang', emote:'😤', text:'…두고 봐라. (이 악물고)',
    cam:{ focus:'kang', push:0.6, holdMs:1800, auto:true } },
]};
// reduced-motion: 정적 풀텍스트 5박스 + 정지 overseer (push/shake/타자 없음, 자동진행 무시) = 스파인 베이스라인.
```

---

## 10. 저장/진행 (SaveV2 마이그레이션) — §7.4 참조

추가: `recordResult(stageId, verdict, stars)` = win이면 `stages[id]='cleared'` + `stages[nextStageId]='unlocked'`, `stars[id]=max(prev,stars)`, `currentStageId` 갱신, `saveProgress`(try/catch). 패배는 stars=0 best-of 무해. localStorage 부재 시 전부 no-op.

---

## 11. 결정론 (seeds)

`SEED_OFFSET = { props:555, skyline:999, events:777, stage:1009, bark:1301 }`. 바크 = 전용 mulberry32 인스턴스(`(CONFIG.seed + SEED_OFFSET.bark + session*2654435761) >>> 0`), `_eventRng`/spawn과 무공유. story 이벤트 seed `+SEED_OFFSET.stage`. **벽시계 감사:** `performance.now()` bob(Worker.js:174/Manager.js:256)은 코스메틱·reduced-motion 게이트·컷신 동결(P2) → 검증/점수 경로 밖. 타자기는 `dt` 누적(`Date.now` 아님), e2e는 컷신 스킵 → 타이밍 미검증. 음성 클립은 `voiceId`로 결정(랜덤 멀티픽 제거). `src/logic/*`는 mulberry32만.

---

## 12. 테스트 전략 (unit + e2e)

### Unit (Vitest)
1. **stars.test.ts** — `rateStage`: 패배0/클리어1/시간+저사고2/무사고+콤보3, 경계, 단조, null·NaN→정수[0,3], 스테이지별 임계 차이, shiftSeconds 0 무-나눗셈, 결정론(x100).
2. **bark.test.ts** — 동seed→동시퀀스, back-to-back 금지(≥2풀), 미존재 `(charId,trigger)`→null, `_default` 폴백, **스트림 격리**(바크 draw가 병렬 event-rng 시퀀스 불변 — fixture 주입, 실데이터 미import).
3. **voiceManifest.test.ts** — `resolveVoice`: 부재→`{play:false}`(fetch 0/404 0), 존재→file/charId, pitch 유도(미지 charId→1.0), 명시 pitch 오버라이드, voiceId 없음→부재 취급, null-sentinel 결정(네트워크 0).
4. **progress.test.ts** — `migrate`: v2 passthrough, v1→v2 stars graft(stages 보존), garbage/null/wrong-v→null, **truncated JSON `'{"v":2,'`→defaultSave**, 문자열 stars→0..3 강제; `recordStars` best-of·no-regress·localStorage 부재 no-throw.
5. **campaign.test.ts** — `applyStage`: `workerCount===roster.length`, `targetFloors===targetBuildings*3`, `floorsPerBuilding` 불변(3), 화이트리스트 거부, **`arcadeStage(mode)` config 스냅샷이 현행 `applyDifficulty`와 바이트 동일**, **roster 아키타입이 config에 노출되어 spawn이 읽음** (P1-6).
6. **dialogue.test.ts** — 커서 정확성, end 초과 안전.

### E2E (Playwright)
7. **story.spec.ts** (NEW): `/?skipCut` → `#story-start-btn` → 캔버스+`#hud` 가시, `status==='playing'`, 콘솔 0; win 구동 → `#result-stars`에 `⭐`, `#result-next`, 콘솔 0; **단계2 추가**: `/?fastCut`로 1개 실경로 — `#story` 잠깐 가시→`#story-text` 비공백→터미널상태(status `'playing'`/결과) 도달(타이밍 미검증, 넉넉한 waitFor); reduced-motion 경로 — `.story-bar` `transition:none` + 풀텍스트 즉시 + **자동진행 미발생**(입력 없이 줄 불변); skip 경로 — `#story-skip` 클릭 → `cutscene→playing` (NOT `→paused`), onComplete 1회; **outro 렌더 중 캔버스 페인팅 지속**(P0-1: `g.running===true` 또는 카메라 프레임 카운터 전진 검증).
8. **game.spec.ts — 0 EDITS.** 아케이드 바이트 동일 불변식. 새 id/오버레이가 아케이드 클릭 가로채거나 콘솔 에러 0 위반 금지.
9. **음성 부재 안전:** 빈 매니페스트 → fetch 0 → 404 0 → "0 console error" 자동 보호. 자산 커밋 전 매니페스트에 URL 추가 금지.

---

## 13. main.js 통합 (startShift, 아케이드 바이트 동일)

- `startGame(mode)` → `startShift(stageConfig)`(§6.4); arcade = `arcadeStage(mode)` → `introId:null` → `'cutscene'` 미진입 → `menu→playing→win/defeat` 동일.
- **VERDICT LATCH = `game.step` 마지막 줄**(`g._verdictLatched` 플래그, §6.3) — `Game.js` 미수정(P0-3), `game.spec.ts` 0-edits 보존.
- `onVerdict`(§6.3): 스냅샷 → rateStage(try/catch) → recordResult → 아웃트로 → `renderResult` → `stop()` 1회.
- **`Menu` 분리**(P0-1): `renderResult`(DOM만, stop 없음) 신설; 아케이드 `showResult`는 `renderResult`+`stop()` 호출(현행 동작 유지). story `stop()`은 아웃트로 onComplete 끝.
- **`HireMenu` 게이트**(P0-2): KeyH + toggle 클릭을 **`status==='playing' && this.game.running`** (둘 다) — pause가 `status='playing'` 유지하므로 단일 `status` 게이트는 pause 중 KeyH 버그 유발 → 합집합 필수.
- **buildWorld 로스터 훅**(P1-6): `spawnWorkers(seed, count, roster.members.map(m=>m.archetypeId))`로 **로스터 아키타입으로 스폰**; `placed[i]`에 `wk.charName = roster[i].name`, `wk.charId = roster[i].charId`(네임드만; 조연은 null). 이로써 이름↔아키타입↔음성↔바크가 정합. (현행 `spawnWorkers`가 RNG로 아키타입 롤 → 인덱스 zip 불가였던 결함 해소.)
- 바크/`resolveFocus`/`SKIP_CUT`/`FAST_CUT`/`CutsceneController`/`StoryScene`/`BarkLine` 와이어링; 리스타트 시 `barkLine.reset()`/`g._barkLast`/`g._barkCooldown` 리셋.

---

## 14. 구현 스토리 시퀀싱 (ordered ST1..ST14, spine-first, voice-last)

각 스토리는 **독립 출시 가능**(npm test + tsc --noEmit + e2e 0-error + 아케이드 `game.spec.ts` 무수정). 현실주의 순서 채택: 독립 leaf(별점·바크) 선행, **신규 메커니즘(카메라 라이프사이클)을 코드-헤비 막바지로 격리**, 음성 dead-last.

| ST | 스토리 | 게이트 / 출시 증명 |
|---|---|---|
| **ST1** | **verdict 래치** (main.js step 마지막 줄, `_verdictLatched` 플래그). 순수 리팩터, 아케이드 무변경. | `game.spec.ts` 0-edits green; 이중결과 없음. |
| **ST2** | **seeds.js + progress.js (SaveV2 직접) + Menu `stop()` 분리(renderResult)** + progress.test.ts. | progress.test green; localStorage 부재 무크래시; 아케이드 결과 동일. |
| **ST3** | **campaign.js (`StageDef[]` + starGoals 필드 존재) + applyStage + arcadeStage + spawnWorkers 로스터 인자** + campaign.test.ts. | 아케이드 바이트 스냅샷; applyStage 회귀 green; roster 아키타입 스폰 검증. |
| **ST4** | **startShift 리팩터 + 로스터 훅(charName/charId) + archetypes name + HireMenu 게이트(P0-2).** **GATE: 플레이스홀더 정적 텍스트가 s1→s2→s3 구동**(컷신 없음). | s1→s2→s3 진행 플레이 가능; `game.spec.ts` 0-edits. |
| **ST5** | **네임드 크루** 표면화: ConfrontationPrompt charName, HUD/결과 이름. | 한국어 이름 인게임 표시. |
| **ST6** | **밸런스 패스**(3 스테이지 오버라이드 튜닝; S2 달래기 전환 강제 검증). | 수동 + 기존 로직 테스트 green. |
| **ST7** | **dialogue.js 러너 + StoryScene (정적 DOM 박스, 카메라 없음) + script_act1.js(인트로/아웃트로 텍스트) + characters.js** + dialogue.test.ts. ST4 플레이스홀더 대체. | **컷신 = 정적 DOM (= 스파인/a11y 베이스라인). status='cutscene' 불필요.** story.spec.ts(스킵 경로). |
| **ST8** | **별점 — stars.js + rateStage를 래치에 와이어 + SaveV2 best-stars + `#result-stars` + Menu story 분기** + stars.test.ts. | 결과에 별점 표시; best-stars 영속; story.spec.ts `⭐` 검증. |
| **ST9** | **바크(데이터) — barks_act1.js (~150줄)** 작성, 와이어 없음. | 데이터 전용; lint/load. |
| **ST10** | **바크(로직+와이어) — barks.js pickBark(seeded) + bark.test.ts + main.js 바크 와이어링**(8 트리거, `#bark` + 토스트) + Manager `_act` 콜백. | 바크 토스트/`#bark` 표면화, 결정론, 콘솔 0; 스트림 격리 테스트 green. |
| **ST11** | **카메라 컷신 — CutsceneController + `status='cutscene'` 라이프사이클 + Game.js RAF 훅 + Worker/Manager freeze 가드(P2) + CamBeat + resolveFocus + 레터박스 + 타자기 + skip + onVerdict 아웃트로 경로.** reduced-motion → ST7 정적 박스로 강등(자동진행 강제 off, P3). + story.spec.ts(fastCut/skip/reduced-motion/outro-painting). | sim 동결·verdict 무경쟁·엔티티 동결·reduced-motion 정적; `game.spec.ts` 0-edits; outro 중 캔버스 페인팅 지속(P0-1). **최대 위험 — 가장 강하게 게이트.** |
| **ST12** | **음성(엔진) — AudioManager.playVoice + voiceManifest.js(선언 포맷만 fetch, P1-3)** + voiceManifest.test.ts. **매니페스트 빈 출시** → 전부 fallback, 404 0. | 음성 경로 존재, 무음 안전; 자산 0개로 `game.spec.ts`/`story.spec.ts` 0-error. |
| **ST13** | **음성(자산) — CC0/MeloTTS-Korean `.ogg`(+선택 mp3) 커밋, VOICE_MANIFEST_BY_ID 채움(+formats), CREDITS.md/README.** 컷신 Tier1 + 바크 Tier2 음성화(A→C, D→C seam). | per-character pitch 가청; mute/volume 존중; 콘솔 0(커밋 파일→404 0). **서브셋만 커밋해도 출시**(나머지 폴백). |
| **ST14** | **통합 폴리시 패스** — z-order 문서화(HUD < confront/toast < story(12) < result(>12)), `StoryScene.finish()`가 `bars-in` 제거+`#story` hide를 `showResult` 전 동기 수행, 리스타트 사이클(win→skip→restart→win, `g.elapsed` 전진) 통합 테스트. | 전 게이트 green; 1-frame flash/리스타트 no-op 부재 확인. |

> **단계화 핵심:** ST1–ST10이 **카메라/음성을 전혀 안 건드리고** 풀 플레이 3-스테이지 스토리(정적 박스 + 별점 + 바크)를 출시. ST11이 카메라를 격리·최강 게이트. ST12/13이 음성 dead-last·omit 가능. ST1→ST14 매 단계 green 게이트로 진행.

> **Phase A (ST1–ST6) 구현 완료 (2026-06-06):** 스토리 진행 골격(`campaign.js`/`progress.js`/`seeds.js`/`startShift`) + 네임드 크루(봉구/지훈/만식/태경) + SaveV2 + `#result-next` 진행. 아케이드 byte-identical(`game.spec.ts` 0-수정), 유닛+e2e 그린. **남은 것:** 3 스테이지 밸런스 체감(특히 S2가 윽박→폭동으로 달래기 전향을 강제하는지)은 사람 플레이테스트로 확정 권장. 다음: Phase B (ST7–ST10 dialogue·StoryScene·별점·바크).

---

## 15. 비범위 (YAGNI for Act 2)

- Act 2 "재개발 1구역" 콘텐츠(정 상무 아크) — S3 훅 한 줄만, 구현 없음.
- 일시정지 가능 컷신(`cutscene-paused` 서브플래그) — 스킵이 탈출구; 위험표면 확대 금지.
- "정확 리트라이 재현"(세션 고정 시드) — `_session` 범프가 의도적; Act 2 플래그.
- 마동탁 3D 엔티티 — 영구히 토스트/대사 전용.
- 워커별 한국어 canvas 렌더 — 금지(불변식); DOM `#bark`/토스트만.
- 멀티 화자 TTS 모델 — 단일 KR + playbackRate로 충분.

---

## 16. 불변식 (절대)

1. **아케이드 바이트 동일 + `game.spec.ts` 0-edits** — story는 `g.mode==='story'` 게이트; `arcadeStage`=현행 `applyDifficulty` 스냅샷; 새 DOM은 아케이드에서 숨김/null-guard.
2. **`src/logic/*` THREE-free·DOM-free·결정론(seeded mulberry32만)** — campaign/stars/progress/dialogue/barks/seeds/voiceManifest 순수; DOM/THREE는 StoryScene/CutsceneController/AudioManager/main.js에만.
3. **CONFIG 싱글톤 in-place, `floorsPerBuilding=3` 고정** — 화이트리스트가 제외, `applyStage`가 `targetFloors` 재유도.
4. **`evaluate()` 3-state 무변경; `computeScore` 재사용(미수정)** — `rateStage`는 신규 순수, 출력 소비만.
5. **NO alert/confirm/prompt + 콘솔 에러 0** — 전 UI는 DOM 오버레이/토스트; 빈 매니페스트→fetch 0; 실패 swallow.
6. **기존 e2e id 보존, 신규만 추가** — `#story*`/`#story-start-btn`/`#story-skip`/`#result-stars`/`#result-next`/`#bark`. 기존 의미 무변경.
7. **verdict 래치 → showResult/recordResult 정확히 1회** — `_verdictLatched` 플래그 + `status='cutscene'` 게이트 + `_done` 가드 삼중.
8. **워커 정체성 = 이름(DOM) + 이모지** — Korean canvas 오버헤드 0; STATE_COLOR body 덮기 무변경.
9. **전 게임 텍스트 한국어 막장 톤.**
10. **라이벌 마동탁 = 대사/토스트 전용, 3D 없음** — `focus:'madongtak'`→null.
11. **reduced-motion 존중** — `body.reduced-motion` + `SETTINGS.reducedMotion`; pushIn/shake/타자기/레터박스/자동진행 전부 게이트; 컷신은 정적 박스 베이스라인으로 강등.
12. **자산 CC0/MIT only + CREDITS** — MeloTTS-Korean(MIT), edge-tts/Azure/CC-BY-NC 금지; 빈 출시 시 무음/텍스트 폴백.
13. **컷신 중 sim 전체(production·economy·events·verdict·entity locomotion) 동결, RAF는 렌더 지속** — step 가드 + Worker/Manager cutscene 가드; `stop()` 미사용.
14. **`stop()`은 결과 표시 시 정확히 1회**(아케이드: showResult; 스토리: 아웃트로 onComplete) — `start()`의 `if(running)return` 가드와 정합.
15. **바크 RNG 격리** — 전용 `_barkRng`, draw는 pickBark 1곳, `_eventRng`/spawn 무공유.