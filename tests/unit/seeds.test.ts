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
