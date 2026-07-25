import { describe, expect, it } from "vitest";

import {
  applyDragRotation,
  isRotationSettled,
} from "../src/scene/dragRotation";

describe("applyDragRotation", () => {
  it("maps horizontal and vertical pointer movement to yaw and pitch", () => {
    expect(applyDragRotation({ pitch: 0, yaw: 0 }, 10, -5)).toEqual({
      pitch: -0.03,
      yaw: 0.06,
    });
  });

  it("clamps vertical rotation while leaving yaw unrestricted", () => {
    expect(applyDragRotation({ pitch: 0.2, yaw: 1 }, 100, 100)).toEqual({
      pitch: 0.28,
      yaw: 1.6,
    });
  });
});

describe("isRotationSettled", () => {
  it("distinguishes settled and visible rotation differences", () => {
    expect(
      isRotationSettled(
        { pitch: 0.1, yaw: 0.2 },
        { pitch: 0.1004, yaw: 0.2004 },
      ),
    ).toBe(true);
    expect(
      isRotationSettled(
        { pitch: 0.1, yaw: 0.2 },
        { pitch: 0.101, yaw: 0.2 },
      ),
    ).toBe(false);
  });
});
