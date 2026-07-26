import test from "node:test";
import assert from "node:assert/strict";
import {
  processTranscript,
  SAMPLE_TRANSCRIPT,
} from "../src/diary-service.mjs";

test("processes a transcript through the API-compatible request", async () => {
  let capturedRequest;
  const result = await processTranscript(SAMPLE_TRANSCRIPT, {
    delay: 0,
    onRequest: (request) => {
      capturedRequest = request;
    },
  });

  assert.equal(capturedRequest.promptVersion, "voice-diary.v1");
  assert.equal(capturedRequest.schemaVersion, "diary-card.v1");
  assert.doesNotMatch(capturedRequest.cleanedTranscript, /嗯|就是|然后|那个|其实/);
  assert.equal(result.source, "local-simulated");
  assert.equal(result.diary.title, "慢慢向前走");
  assert.equal(result.emotion.primary, "hopeful");
});

test("keeps filler words out of the final diary", async () => {
  const result = await processTranscript(SAMPLE_TRANSCRIPT, { delay: 0 });
  const finalText = [result.diary.title, ...result.diary.content].join("");

  assert.doesNotMatch(finalText, /嗯|就是|然后|那个|其实/);
});
