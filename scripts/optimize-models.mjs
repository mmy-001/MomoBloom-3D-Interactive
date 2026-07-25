import { mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const originalDir = path.join(root, "assets", "models", "original");
const runtimeDir = path.join(root, "assets", "models", "runtime");
const qualityDir = path.join(root, "assets", "models", "quality");
const command = process.execPath;
const cliPath = path.join(
  root,
  "node_modules",
  "@gltf-transform",
  "cli",
  "bin",
  "cli.js",
);

const models = [
  ["spirit.glb", "spirit"],
  ["spirit-base.glb", "spirit-base"],
];

function run(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: root,
      stdio: "inherit",
      shell: false,
    });
    child.once("error", reject);
    child.once("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Command failed (${code}): ${command} ${args.join(" ")}`));
    });
  });
}

await mkdir(runtimeDir, { recursive: true });
await mkdir(qualityDir, { recursive: true });

for (const [inputName, modelName] of models) {
  const input = path.join(originalDir, inputName);
  const qualityOutput = path.join(qualityDir, `${modelName}.quality.glb`);
  const runtimeOutput = path.join(runtimeDir, `${modelName}.optimized.glb`);

  await run([
    cliPath,
    "optimize",
    input,
    qualityOutput,
    "--compress",
    "meshopt",
    "--texture-compress",
    "webp",
    "--texture-size",
    "2048",
    "--simplify",
    "false",
    "--flatten",
    "false",
    "--join",
    "false",
    "--palette",
    "false",
  ]);
  await run([cliPath, "validate", qualityOutput]);

  await run([
    cliPath,
    "optimize",
    qualityOutput,
    runtimeOutput,
    "--compress",
    "meshopt",
    "--texture-compress",
    "webp",
    "--texture-size",
    "1024",
    "--simplify",
    "true",
    "--simplify-ratio",
    "0.5",
    "--simplify-error",
    "0.001",
    "--flatten",
    "false",
    "--join",
    "false",
    "--palette",
    "false",
  ]);
  await run([cliPath, "validate", runtimeOutput]);
}
