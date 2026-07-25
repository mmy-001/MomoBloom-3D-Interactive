const DEFAULT_CONTENT = [
  "允许自己慢慢成长，",
  "也相信每一步都算数。",
];

function cleanText(value, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

export function formatCardData(input) {
  if (!input || typeof input !== "object") {
    throw new Error("返回数据格式无效");
  }

  const title = Array.from(cleanText(input.title)).slice(0, 24).join("");
  if (!title) {
    throw new Error("标题不能为空");
  }

  const content = Array.isArray(input.content)
    ? input.content
        .map((line) => cleanText(line))
        .filter(Boolean)
        .slice(0, 4)
    : DEFAULT_CONTENT;

  return {
    title,
    content,
    signature: cleanText(input.signature, "今日寄语"),
    theme: input.theme === "rose" ? "rose" : "rose",
    animation:
      input.animation === "handwriting" ? "handwriting" : "handwriting",
    source: "local-pre-generated",
  };
}

export async function getMockModelResponse({ delay = 650 } = {}) {
  await new Promise((resolve) => setTimeout(resolve, delay));

  return {
    title: "一直朝着光前进",
    content: DEFAULT_CONTENT,
    signature: "今日寄语",
    theme: "rose",
    animation: "handwriting",
    source: "local-pre-generated",
  };
}
