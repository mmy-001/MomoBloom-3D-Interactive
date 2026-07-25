import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function assertFrameSet(directory, expectedSource) {
  const manifestPath = path.join(root, "assets", directory, "manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));

  assert.equal(manifest.frameCount, 36);
  assert.equal(manifest.files.length, 36);
  assert.equal(manifest.width, 720);
  assert.equal(manifest.height, 720);
  assert.ok(manifest.duration > 7 && manifest.duration < 9);
  assert.match(manifest.source, expectedSource);
  assert.equal(manifest.matte, "none");

  await Promise.all(
    manifest.files.map((file) =>
      access(path.join(root, "assets", directory, file)),
    ),
  );
}

test("purple frame manifest describes 36 readable WebP assets", async () => {
  await assertFrameSet("frames", /87804405/);
});

test("pink frame manifest describes 36 readable WebP assets", async () => {
  await assertFrameSet("pink-frames", /8efebc16/);
});
