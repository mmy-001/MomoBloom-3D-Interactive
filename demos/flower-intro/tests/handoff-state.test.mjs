import test from "node:test";
import assert from "node:assert/strict";

import {
  resolveHandoffPhase,
  stageCopy,
} from "../src/handoff-state.mjs";

test("keeps the intro visible until it ends", () => {
  assert.equal(
    resolveHandoffPhase({ introEnded: false, sceneStatus: "fetching" }),
    "intro",
  );
});

test("shows loading only after the intro ends while the scene is pending", () => {
  assert.equal(
    resolveHandoffPhase({ introEnded: true, sceneStatus: "parsing" }),
    "loading",
  );
});

test("enters the scene immediately when it is ready", () => {
  assert.equal(
    resolveHandoffPhase({ introEnded: true, sceneStatus: "ready" }),
    "scene",
  );
});

test("surfaces a scene loading error after the intro", () => {
  assert.equal(
    resolveHandoffPhase({ introEnded: true, sceneStatus: "error" }),
    "error",
  );
});

test("maps real loading stages to concise user-facing copy", () => {
  assert.equal(stageCopy("fetching"), "正在连接精灵空间");
  assert.equal(stageCopy("parsing"), "正在准备水晶材质");
  assert.equal(stageCopy("compiling"), "正在点亮第一帧");
});
