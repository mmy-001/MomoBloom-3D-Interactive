import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDiaryPrompt,
  buildDiaryRequest,
} from "../src/prompt-builder.mjs";

const rawTranscript =
  "嗯，就是我今天有一点累，但是回家的时候看到天空很好看。";
const cleanedTranscript = "我今天有一点累，但是回家的时候看到天空很好看。";

test("builds a constrained diary prompt", () => {
  const prompt = buildDiaryPrompt({ rawTranscript, cleanedTranscript });

  assert.match(prompt, /diary-card\.v1/);
  assert.match(prompt, /calm、hopeful、tired、sad、excited、uncertain/);
  assert.match(prompt, /4 到 12 个汉字/);
  assert.match(prompt, /1 到 3 行/);
  assert.match(prompt, /只返回 JSON/);
  assert.match(prompt, /不得虚构/);
  assert.match(prompt, new RegExp(rawTranscript));
  assert.match(prompt, new RegExp(cleanedTranscript));
});

test("builds the future API request envelope", () => {
  const request = buildDiaryRequest(rawTranscript);

  assert.equal(request.rawTranscript, rawTranscript);
  assert.equal(request.cleanedTranscript, cleanedTranscript);
  assert.equal(request.promptVersion, "voice-diary.v1");
  assert.equal(request.schemaVersion, "diary-card.v1");
  assert.match(request.prompt, /中文私人日记编辑器/);
});
