import { describe, expect, it } from "vitest";

import {
  computeDesignZoom,
  MODEL_ANCHORS,
  PHONE_SCREEN_BOUNDS,
  SCENE_DESIGN_SIZE,
} from "../src/scene/sceneLayout";

describe("scene layout", () => {
  it("uses the supplied background coordinate system", () => {
    expect(SCENE_DESIGN_SIZE).toEqual({ width: 941, height: 1672 });
    expect(PHONE_SCREEN_BOUNDS.left).toBeGreaterThan(0);
    expect(PHONE_SCREEN_BOUNDS.right).toBeLessThan(941);
    expect(PHONE_SCREEN_BOUNDS.top).toBeGreaterThan(0);
    expect(PHONE_SCREEN_BOUNDS.bottom).toBeLessThan(1672);
  });

  it("places the spirit above the cup within the phone screen", () => {
    expect(MODEL_ANCHORS.spirit.y).toBeLessThan(
      MODEL_ANCHORS["spirit-base"].y,
    );
    expect(MODEL_ANCHORS.spirit.x).toBeGreaterThan(
      PHONE_SCREEN_BOUNDS.left,
    );
    expect(MODEL_ANCHORS["spirit-base"].x).toBeLessThan(
      PHONE_SCREEN_BOUNDS.right,
    );
    expect(MODEL_ANCHORS.spirit).toMatchObject({
      y: 765,
      scale: 4.75,
    });
    expect(MODEL_ANCHORS["spirit-base"]).toMatchObject({
      y: 1092,
      scale: 5.35,
    });
  });

  it("scales the orthographic camera with the rendered phone screen", () => {
    expect(computeDesignZoom(751, 1612)).toBeCloseTo(100, 5);
    expect(computeDesignZoom(375.5, 806)).toBeCloseTo(50, 5);
  });
});
