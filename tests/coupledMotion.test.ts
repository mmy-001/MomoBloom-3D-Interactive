import { describe, expect, it } from "vitest";

import {
  stepVerticalMotion,
  worldDistanceToLocal,
} from "../src/scene/coupledMotion";

describe("stepVerticalMotion", () => {
  it("caps upward movement at the safe ceiling", () => {
    expect(
      stepVerticalMotion(
        { position: 0.29, velocity: 3 },
        1 / 30,
        { floor: 0, ceiling: 0.3 },
      ),
    ).toEqual({ position: 0.3, velocity: 0 });
  });

  it("keeps downward movement above the floor and rebounds", () => {
    const next = stepVerticalMotion(
      { position: 0.01, velocity: -2 },
      1 / 30,
      { floor: 0, ceiling: 0.3 },
    );

    expect(next.position).toBe(0);
    expect(next.velocity).toBeGreaterThan(0);
  });

  it("settles small floor impacts instead of bouncing forever", () => {
    expect(
      stepVerticalMotion(
        { position: 0, velocity: -0.5 },
        1 / 60,
        { floor: 0, ceiling: 0.3 },
      ),
    ).toEqual({ position: 0, velocity: 0 });
  });
});

describe("worldDistanceToLocal", () => {
  it("accounts for the model anchor scale", () => {
    expect(worldDistanceToLocal(0.3, 4.75)).toBeCloseTo(0.06316, 4);
  });
});
