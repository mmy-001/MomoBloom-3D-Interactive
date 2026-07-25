import { cp, mkdir } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const source = path.join(root, "assets");
const outFlagIndex = process.argv.indexOf("--out");
const outDir =
  outFlagIndex >= 0 && process.argv[outFlagIndex + 1]
    ? process.argv[outFlagIndex + 1]
    : "demo-dist";
const profileFlagIndex = process.argv.indexOf("--profile");
const profile =
  profileFlagIndex >= 0 ? process.argv[profileFlagIndex + 1] : "all";
const destination = path.join(root, outDir, "assets");
const directories =
  profile === "original"
    ? ["backgrounds", path.join("models", "original")]
    : [
        "backgrounds",
        path.join("models", "runtime"),
        path.join("models", "quality"),
        path.join("models", "smooth"),
      ];

await mkdir(destination, { recursive: true });
for (const directory of directories) {
  await cp(path.join(source, directory), path.join(destination, directory), {
    recursive: true,
    force: true,
  });
}
