import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const outputDir = path.join(root, "output", "verification");
const files = [
  "assets/models/original/spirit.glb",
  "assets/models/runtime/spirit.optimized.glb",
  "assets/models/original/spirit-base.glb",
  "assets/models/runtime/spirit-base.optimized.glb",
];

function readGlbJson(bytes) {
  if (bytes.subarray(0, 4).toString() !== "glTF") {
    throw new Error("Invalid GLB magic");
  }
  const jsonLength = bytes.readUInt32LE(12);
  return JSON.parse(
    bytes
      .subarray(20, 20 + jsonLength)
      .toString("utf8")
      .replace(/\u0000+| +$/g, ""),
  );
}

function summarizeGltf(gltf) {
  const accessors = gltf.accessors ?? [];
  let vertices = 0;
  let indices = 0;
  let primitives = 0;
  for (const mesh of gltf.meshes ?? []) {
    for (const primitive of mesh.primitives ?? []) {
      primitives += 1;
      if (primitive.attributes?.POSITION !== undefined) {
        vertices += accessors[primitive.attributes.POSITION]?.count ?? 0;
      }
      if (primitive.indices !== undefined) {
        indices += accessors[primitive.indices]?.count ?? 0;
      }
    }
  }
  return {
    vertices,
    indices,
    primitives,
    textures: (gltf.textures ?? []).length,
    images: (gltf.images ?? []).map((image) => image.mimeType ?? "external"),
  };
}

const assets = [];
for (const relativePath of files) {
  const absolutePath = path.join(root, relativePath);
  const bytes = await readFile(absolutePath);
  assets.push({
    path: relativePath.replaceAll("\\", "/"),
    bytes: bytes.length,
    sha256: createHash("sha256").update(bytes).digest("hex"),
    ...summarizeGltf(readGlbJson(bytes)),
  });
}

const reductions = ["spirit", "spirit-base"].map((model) => {
  const original = assets.find(
    (asset) => asset.path.endsWith(`/original/${model}.glb`),
  );
  const optimized = assets.find(
    (asset) => asset.path.endsWith(`/runtime/${model}.optimized.glb`),
  );
  return {
    model,
    percent: Number(
      ((1 - optimized.bytes / original.bytes) * 100).toFixed(2),
    ),
  };
});

await mkdir(outputDir, { recursive: true });
await writeFile(
  path.join(outputDir, "asset-report.json"),
  `${JSON.stringify({ generatedAt: new Date().toISOString(), assets, reductions }, null, 2)}\n`,
  "utf8",
);

for (const reduction of reductions) {
  console.log(`${reduction.model}: ${reduction.percent}% smaller`);
}
