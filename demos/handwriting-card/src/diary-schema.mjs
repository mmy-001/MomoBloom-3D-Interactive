const EMOTIONS = new Set([
  "calm",
  "hopeful",
  "tired",
  "sad",
  "excited",
  "uncertain",
]);

const DEFAULT_PRESENTATION = Object.freeze({
  theme: "blue-floral",
  transition: "pop",
  scaleFrom: 0.82,
  durationMs: 620,
});

function requiredText(value, message) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(message);
  }
  return value.trim();
}

function unicodeLength(value) {
  return Array.from(value).length;
}

function score(value) {
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 1;
}

function normalizePresentation(value) {
  const input = value && typeof value === "object" ? value : {};
  return {
    theme:
      input.theme === "blue-floral"
        ? input.theme
        : DEFAULT_PRESENTATION.theme,
    transition:
      input.transition === "pop"
        ? input.transition
        : DEFAULT_PRESENTATION.transition,
    scaleFrom:
      typeof input.scaleFrom === "number" &&
      input.scaleFrom >= 0.65 &&
      input.scaleFrom <= 1
        ? input.scaleFrom
        : DEFAULT_PRESENTATION.scaleFrom,
    durationMs:
      Number.isInteger(input.durationMs) &&
      input.durationMs >= 240 &&
      input.durationMs <= 1800
        ? input.durationMs
        : DEFAULT_PRESENTATION.durationMs,
  };
}

export function validateDiaryResponse(input) {
  if (!input || typeof input !== "object") {
    throw new Error("日记响应格式无效");
  }
  if (input.schemaVersion !== "diary-card.v1") {
    throw new Error("Schema 版本不受支持");
  }
  if (input.source !== "local-simulated" && input.source !== "api-model") {
    throw new Error("日记来源不受支持");
  }

  const title = requiredText(input.diary?.title, "日记标题不能为空");
  const titleLength = unicodeLength(title);
  if (titleLength < 4 || titleLength > 12) {
    throw new Error("标题长度必须为 4 到 12 个字符");
  }

  if (
    !Array.isArray(input.diary?.content) ||
    input.diary.content.length < 1 ||
    input.diary.content.length > 3
  ) {
    throw new Error("日记正文必须为 1 到 3 行");
  }

  const content = input.diary.content.map((line) => {
    const normalized = requiredText(line, "日记正文不能包含空行");
    if (unicodeLength(normalized) > 22) {
      throw new Error("日记正文每行不能超过 22 个字符");
    }
    return normalized;
  });

  if (!EMOTIONS.has(input.emotion?.primary)) {
    throw new Error("情绪标签不受支持");
  }
  if (!score(input.emotion?.intensity) || !score(input.emotion?.confidence)) {
    throw new Error("情绪数值必须处于 0 到 1");
  }

  return {
    schemaVersion: "diary-card.v1",
    source: input.source,
    input: {
      rawTranscript: requiredText(
        input.input?.rawTranscript,
        "缺少原始语音转写",
      ),
      cleanedTranscript: requiredText(
        input.input?.cleanedTranscript,
        "缺少清理后的语音转写",
      ),
    },
    diary: {
      title,
      content,
      signature:
        typeof input.diary.signature === "string" &&
        input.diary.signature.trim()
          ? input.diary.signature.trim()
          : "今日心语",
    },
    emotion: {
      primary: input.emotion.primary,
      intensity: input.emotion.intensity,
      confidence: input.emotion.confidence,
    },
    presentation: normalizePresentation(input.presentation),
  };
}
