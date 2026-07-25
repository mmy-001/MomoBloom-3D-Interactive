import { describe, expect, it } from "vitest";

import * as api from "../src/index";

describe("public API", () => {
  it("exports both reusable components", () => {
    expect(api.InteractiveSpirit).toBeTypeOf("function");
    expect(api.MomoBloomScene).toBeTypeOf("function");
  });
});
