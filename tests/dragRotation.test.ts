import { describe, expect, it } from "vitest";

import {
  applyDragRotation,
  isMomentumSettled,
  isRotationSettled,
  momentumFromDrag,
  stepRotationMomentum,
} from "../src/scene/dragRotation";

describe("applyDragRotation", () => {
  it("maps horizontal and vertical pointer movement to yaw and pitch", () => {
    expect(applyDragRotation({ pitch: 0, yaw: 0 }, 10, -5)).toEqual({
      pitch: -0.05,
      yaw: 0.1,
    });
  });

  it("clamps vertical rotation while leaving multi-turn yaw unrestricted", () => {
    expect(applyDragRotation({ pitch: 0.2, yaw: 1 }, 100, 100)).toEqual({
      pitch: 0.28,
      yaw: 2,
    });
    expect(
      applyDragRotation({ pitch: 0, yaw: Math.PI * 2 }, 100, 0).yaw,
    ).toBeCloseTo(Math.PI * 2 + 1);
  });
});

describe("rotation momentum", () => {
  it("converts pointer velocity into finite capped momentum", () => {
    expect(momentumFromDrag(80, -20, 1 / 60)).toEqual({
      pitch: -2,
      yaw: 10,
    });
    expect(momentumFromDrag(80, -20, 0)).toEqual({
      pitch: 0,
      yaw: 0,
    });
  });

  it("continues rotation after release and decays momentum", () => {
    const next = stepRotationMomentum(
      { pitch: 0, yaw: 0 },
      { pitch: 0.5, yaw: 4 },
      1 / 60,
    );

    expect(next.rotation.yaw).toBeGreaterThan(0);
    expect(Math.abs(next.momentum.yaw)).toBeLessThan(4);
    expect(isMomentumSettled(next.momentum)).toBe(false);
    expect(isMomentumSettled({ pitch: 0.0004, yaw: -0.0004 })).toBe(true);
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
