import { describe, expect, it } from "vitest";

import {
  MODEL_ASSETS,
  ORIGINAL_MODEL_ASSETS,
  QUALITY_MODEL_ASSETS,
  SMOOTH_MODEL_ASSETS,
  resolveModelAsset,
} from "../src/assets";

describe("model registry", () => {
  it("registers both runtime models", () => {
    expect(Object.keys(MODEL_ASSETS)).toEqual(["spirit", "spirit-base"]);
    expect(resolveModelAsset("spirit")).toContain("spirit.optimized.glb");
    expect(resolveModelAsset("spirit-base")).toContain(
      "spirit-base.optimized.glb",
    );
    expect(Object.keys(QUALITY_MODEL_ASSETS)).toEqual([
      "spirit",
      "spirit-base",
    ]);
    expect(resolveModelAsset("spirit", "quality")).toContain(
      "spirit.quality.glb",
    );
    expect(resolveModelAsset("spirit", "smooth")).toContain(
      "spirit.smooth.glb",
    );
    expect(Object.keys(SMOOTH_MODEL_ASSETS)).toHaveLength(2);
    expect(resolveModelAsset("spirit", "original")).toContain(
      "original/spirit.glb",
    );
    expect(Object.keys(ORIGINAL_MODEL_ASSETS)).toHaveLength(2);
  });
});
