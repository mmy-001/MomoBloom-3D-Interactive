import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

function magic(relativePath: string): string {
  return readFileSync(new URL(relativePath, import.meta.url))
    .subarray(0, 4)
    .toString();
}

function magicHex(relativePath: string): string {
  return readFileSync(new URL(relativePath, import.meta.url))
    .subarray(0, 4)
    .toString("hex");
}

describe("packaged assets", () => {
  it("contains valid original and optimized GLBs", () => {
    expect(magic("../assets/models/original/spirit.glb")).toBe("glTF");
    expect(magic("../assets/models/runtime/spirit.optimized.glb")).toBe(
      "glTF",
    );
    expect(magic("../assets/models/original/spirit-base.glb")).toBe("glTF");
    expect(
      magic("../assets/models/runtime/spirit-base.optimized.glb"),
    ).toBe("glTF");
  });

  it("contains the unchanged clean background", () => {
    expect(magicHex("../assets/backgrounds/blue-room-phone.png")).toBe(
      "89504e47",
    );
  });
});
