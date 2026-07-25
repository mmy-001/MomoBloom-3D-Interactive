import { cleanTranscript } from "./transcript.mjs";

export function buildDiaryPrompt({ rawTranscript, cleanedTranscript }) {
  return `你是中文私人日记编辑器。

任务：
1. 删除无语义口水词，合并重复表达，但保留事件、情绪变化和用户原意。
2. 不进行心理诊断，不添加用户没有说过的事实，不得虚构。
3. 生成 4 到 12 个汉字的标题。
4. 正文生成 1 到 3 行，每行不超过 22 个汉字。
5. 从 calm、hopeful、tired、sad、excited、uncertain 中选择一个主要情绪。
6. 输出的 schemaVersion 必须为 diary-card.v1。
7. 只返回 JSON，不返回 Markdown、代码围栏或解释文字。

原始语音转写：
${rawTranscript}

轻度清理文本：
${cleanedTranscript}`;
}

export function buildDiaryRequest(rawTranscript) {
  const cleanedTranscript = cleanTranscript(rawTranscript);

  return {
    rawTranscript,
    cleanedTranscript,
    promptVersion: "voice-diary.v1",
    schemaVersion: "diary-card.v1",
    prompt: buildDiaryPrompt({ rawTranscript, cleanedTranscript }),
  };
}
