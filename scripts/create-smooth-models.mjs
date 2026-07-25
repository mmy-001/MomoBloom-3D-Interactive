import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const qualityDir = path.join(root, "assets", "models", "quality");
const smoothDir = path.join(root, "assets", "models", "smooth");
const cliPath = path.join(
  root,
  "node_modules",
  "@gltf-transform",
  "cli",
  "bin",
  "cli.js",
);
const models = ["spirit", "spirit-base"];

function run(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, {
      cwd: root,
      stdio: "inherit",
      shell: false,
    });
    child.once("error", reject);
    child.once("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Command failed with exit code ${code}`));
    });
  });
}

await mkdir(smoothDir, { recursive: true });

for (const model of models) {
  const input = path.join(qualityDir, `${model}.quality.glb`);
  const output = path.join(smoothDir, `${model}.smooth.glb`);
  await run([
    cliPath,
    "optimize",
    input,
    output,
    "--compress",
    "meshopt",
    "--texture-compress",
    "webp",
    "--texture-size",
    "1024",
    "--simplify",
    "true",
    "--simplify-ratio",
    "0.25",
    "--simplify-error",
    "0.0015",
    "--flatten",
    "false",
    "--join",
    "false",
    "--palette",
    "false",
  ]);
  await run([cliPath, "validate", output]);
}
