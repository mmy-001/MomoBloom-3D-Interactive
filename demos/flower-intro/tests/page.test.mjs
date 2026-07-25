import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("page exposes an accessible interactive canvas shell", async () => {
  const html = await readFile(path.join(root, "index.html"), "utf8");
  const css = await readFile(path.join(root, "src", "styles.css"), "utf8");

  assert.match(html, /<meta name="viewport"/);
  assert.match(html, /<canvas[^>]+id="flower-stage"/);
  assert.match(html, /role="status"/);
  assert.match(html, /src="\.\/src\/app\.mjs"/);
  assert.match(html, /data-flower="purple"/);
  assert.match(html, /data-flower="pink"/);
  assert.match(css, /touch-action:\s*none/);
  assert.match(css, /prefers-reduced-motion/);
});
