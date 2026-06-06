// Story-Mode campaign progress, persisted to localStorage. THREE-free. Versioned (SaveV2) so later
// acts can migrate forward without corrupting older saves. Separate key from settings.js.

/**
 * @typedef {{ v: number, currentStageId: string, stages: Record<string, string>, stars: Record<string, number> }} SaveV2
 */

const KEY = 'tantrum-progress';
const STAGE_IDS = ['s1', 's2', 's3'];

/** @returns {SaveV2} */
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

/**
 * Returns a valid SaveV2 or null (caller falls back to defaultSave()). Never throws.
 * @param {any} raw
 * @returns {any}
 */
export function migrate(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const stages = (raw.stages && typeof raw.stages === 'object') ? { ...raw.stages } : defaultSave().stages;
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
    // Advance only forward: if nextId is already cleared the player is past it — never regress the cursor.
    if (nextId && save.stages[nextId] !== 'cleared') {
      save.stages[nextId] = 'unlocked';
      save.currentStageId = nextId;
    }
  }
  saveProgress(save);
  return save;
}
