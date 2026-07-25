import { describe, expect, it } from "vitest";

import { getSceneModels } from "../src/scene/sceneModels";

describe("getSceneModels", () => {
  it("keeps only the cup when the spirit is disabled", () => {
    expect(getSceneModels(false)).toEqual(["spirit-base"]);
  });

  it("keeps both models by default", () => {
    expect(getSceneModels()).toEqual(["spirit", "spirit-base"]);
  });
});
