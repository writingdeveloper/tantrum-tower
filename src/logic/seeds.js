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
