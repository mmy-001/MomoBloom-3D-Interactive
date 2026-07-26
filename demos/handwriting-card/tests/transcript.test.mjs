import test from "node:test";
import assert from "node:assert/strict";
import { cleanTranscript } from "../src/transcript.mjs";

test("removes filler words without losing negation or events", () => {
  const cleaned = cleanTranscript(
    "嗯，就是我今天其实有一点累，然后那个，事情很多，但是天空很好看。",
  );

  assert.equal(cleaned, "我今天有一点累，事情很多，但是天空很好看。");
  assert.match(cleaned, /但是/);
});

test("preserves negation, time, and named events", () => {
  const cleaned = cleanTranscript(
    "呃，我今天没有放弃，然后晚上和小雨看了电影。",
  );

  assert.equal(cleaned, "我今天没有放弃，晚上和小雨看了电影。");
});

test("normalizes repeated punctuation and whitespace", () => {
  assert.equal(
    cleanTranscript("  啊，我想走走，，  然后  再回家。。。 "),
    "我想走走，再回家。",
  );
});

test("rejects an empty transcript", () => {
  assert.throws(
    () => cleanTranscript("嗯，啊，那个，其实，就是"),
    /没有可处理的语音内容/,
  );
});
