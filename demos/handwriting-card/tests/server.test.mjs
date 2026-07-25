import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { resolveRequestPath } from "../server.mjs";

test("maps the root request to index.html inside the demo", () => {
  const result = resolveRequestPath("/");
  const expected = fileURLToPath(new URL("../index.html", import.meta.url));
  assert.equal(result, expected);
});

test("blocks traversal outside the demo root", () => {
  assert.equal(resolveRequestPath("/..%2Fpackage.json"), null);
});
