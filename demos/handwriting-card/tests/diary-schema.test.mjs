import test from "node:test";
import assert from "node:assert/strict";
import { validateDiaryResponse } from "../src/diary-schema.mjs";

function validResponse(overrides = {}) {
  return {
    schemaVersion: "diary-card.v1",
    source: "local-simulated",
    input: {
      rawTranscript: "嗯，我今天有一点累，但是天空很好看。",
      cleanedTranscript: "我今天有一点累，但是天空很好看。",
    },
    diary: {
      title: "慢慢向前走",
      content: ["今天虽然有些疲惫，", "天空依然很好看。", "我想继续向前走。"],
      signature: "今日心语",
    },
    emotion: {
      primary: "hopeful",
      intensity: 0.68,
      confidence: 0.84,
    },
    ...overrides,
  };
}

test("validates and defaults a complete diary response", () => {
  const result = validateDiaryResponse(validResponse());

  assert.equal(result.schemaVersion, "diary-card.v1");
  assert.equal(result.diary.title, "慢慢向前走");
  assert.deepEqual(result.presentation, {
    theme: "blue-floral",
    transition: "pop",
    scaleFrom: 0.82,
    durationMs: 620,
  });
});

test("rejects an unsupported schema", () => {
  assert.throws(
    () => validateDiaryResponse(validResponse({ schemaVersion: "other.v2" })),
    /Schema 版本不受支持/,
  );
});

test("rejects invalid diary title and row count", () => {
  assert.throws(
    () =>
      validateDiaryResponse(
        validResponse({
          diary: {
            title: "短",
            content: ["一", "二", "三", "四"],
            signature: "今日心语",
          },
        }),
      ),
    /标题长度必须为 4 到 12 个字符/,
  );
});

test("rejects emotion outside the allowed enum", () => {
  assert.throws(
    () =>
      validateDiaryResponse(
        validResponse({
          emotion: { primary: "angry", intensity: 0.5, confidence: 0.8 },
        }),
      ),
    /情绪标签不受支持/,
  );
});

test("rejects emotion scores outside zero and one", () => {
  assert.throws(
    () =>
      validateDiaryResponse(
        validResponse({
          emotion: { primary: "hopeful", intensity: 1.2, confidence: 0.8 },
        }),
      ),
    /情绪数值必须处于 0 到 1/,
  );
});

test("uses safe presentation defaults for unsafe values", () => {
  const result = validateDiaryResponse(
    validResponse({
      presentation: {
        theme: "unknown",
        transition: "spin",
        scaleFrom: 4,
        durationMs: 50,
      },
    }),
  );

  assert.deepEqual(result.presentation, {
    theme: "blue-floral",
    transition: "pop",
    scaleFrom: 0.82,
    durationMs: 620,
  });
});
