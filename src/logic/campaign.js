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
