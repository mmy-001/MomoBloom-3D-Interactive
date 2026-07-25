import { describe, expect, it } from "vitest";

import { stepSpring } from "../src/spirit/springDamper";

describe("stepSpring", () => {
  it("moves toward its target without producing non-finite values", () => {
    const next = stepSpring({ value: 0, velocity: 0 }, 1, 1 / 60);

    expect(next.value).toBeGreaterThan(0);
    expect(Number.isFinite(next.velocity)).toBe(true);
  });

  it("clamps oversized frame deltas", () => {
    const oversized = stepSpring({ value: 0, velocity: 0 }, 1, 1);
    const clamped = stepSpring({ value: 0, velocity: 0 }, 1, 1 / 30);

    expect(oversized).toEqual(clamped);
    expect(oversized.value).toBeLessThan(1);
  });
});
