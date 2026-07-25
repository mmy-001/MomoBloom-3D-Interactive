import test from "node:test";
import assert from "node:assert/strict";

import { clamp } from "../src/motion.mjs";

test("clamp keeps values inside inclusive bounds", () => {
  assert.equal(clamp(-2, 0, 1), 0);
  assert.equal(clamp(0.4, 0, 1), 0.4);
  assert.equal(clamp(3, 0, 1), 1);
});
