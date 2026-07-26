const FILLER_WORDS = [
  "怎么说",
  "然后",
  "其实",
  "就是",
  "那个",
  "嗯",
  "啊",
  "呃",
];

const FILLER_PATTERN = new RegExp(FILLER_WORDS.join("|"), "g");

export function cleanTranscript(rawTranscript) {
  if (typeof rawTranscript !== "string") {
    throw new Error("没有可处理的语音内容");
  }

  let cleaned = rawTranscript
    .trim()
    .replace(/\s+/g, "")
    .replace(FILLER_PATTERN, "")
    .replace(/[，、]{2,}/g, "，")
    .replace(/。{2,}/g, "。")
    .replace(/！{2,}/g, "！")
    .replace(/？{2,}/g, "？")
    .replace(/，([。！？])/g, "$1")
    .replace(/^[，。！？、]+|[，、]+$/g, "");

  if (!cleaned) {
    throw new Error("没有可处理的语音内容");
  }

  if (!/[。！？]$/.test(cleaned)) {
    cleaned += "。";
  }

  return cleaned;
}
