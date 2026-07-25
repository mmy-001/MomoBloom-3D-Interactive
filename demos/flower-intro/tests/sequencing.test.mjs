import test from "node:test";
import assert from "node:assert/strict";

import {
  afterimageFrames,
  bloomFrame,
  playbackDuration,
} from "../src/sequencing.mjs";

test("bloomFrame progresses from the first source frame to the final flower", () => {
  assert.equal(bloomFrame(-100, 0, 35, 6500), 0);
  assert.equal(bloomFrame(0, 0, 35, 6500), 0);
  assert.equal(bloomFrame(3250, 0, 35, 6500), 18);
  assert.equal(bloomFrame(6500, 0, 35, 6500), 35);
  assert.equal(bloomFrame(9000, 0, 35, 6500), 35);
});

test("afterimageFrames returns earlier frames without crossing the first frame", () => {
  assert.deepEqual(afterimageFrames(10, 4), [9, 8, 7, 6]);
  assert.deepEqual(afterimageFrames(2, 4), [1, 0]);
  assert.deepEqual(afterimageFrames(0, 4), []);
});

test("playbackDuration speeds the current timing up by 1.2 times", () => {
  assert.equal(playbackDuration(7.2, 1.2), 5400);
  assert.equal(playbackDuration(8.148, 1.2), 6111);
});
