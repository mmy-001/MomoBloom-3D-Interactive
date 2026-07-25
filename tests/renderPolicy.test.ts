import { describe, expect, it } from "vitest";

import {
  getDprRange,
  needsNextInteractionFrame,
} from "../src/renderPolicy";

describe("render performance policy", () => {
  it("keeps automatic rendering below retina-heavy pixel counts", () => {
    expect(getDprRange("auto")).toEqual([0.8, 1.25]);
    expect(getDprRange("balanced")).toEqual([0.7, 1]);
    expect(getDprRange("smooth")).toEqual([0.65, 0.9]);
    expect(getDprRange("original")).toEqual([0.8, 1.25]);
    expect(getDprRange("quality")).toEqual([1, 2]);
  });

  it("stops idle animation frames and continues active interaction frames", () => {
    expect(
      needsNextInteractionFrame({
        held: false,
        jumpPosition: 0,
        jumpVelocity: 0,
        impactStage: "idle",
        now: 10_000,
        effectDeadline: 9_000,
      }),
    ).toBe(false);

    expect(
      needsNextInteractionFrame({
        held: false,
        jumpPosition: 0.1,
        jumpVelocity: 0,
        impactStage: "idle",
        now: 10_000,
        effectDeadline: 9_000,
      }),
    ).toBe(true);
  });
});
