import { validateDiaryResponse } from "./diary-schema.mjs";
import { buildDiaryRequest } from "./prompt-builder.mjs";

export const SAMPLE_TRANSCRIPT =
  "嗯，就是我今天其实有一点累，然后那个，事情很多，但是回家的路上看到天空很好看，我觉得还是想慢慢往前走。";

export async function processTranscript(
  rawTranscript,
  { delay = 720, onRequest } = {},
) {
  const request = buildDiaryRequest(rawTranscript);
  onRequest?.(request);
  await new Promise((resolve) => setTimeout(resolve, delay));

  return validateDiaryResponse({
    schemaVersion: "diary-card.v1",
    source: "local-simulated",
    input: {
      rawTranscript: request.rawTranscript,
      cleanedTranscript: request.cleanedTranscript,
    },
    diary: {
      title: "慢慢向前走",
      content: [
        "今天虽然有些疲惫，",
        "回家路上的天空依然很好看。",
        "我想按照自己的节奏继续前进。",
      ],
      signature: "今日心语",
    },
    emotion: {
      primary: "hopeful",
      intensity: 0.68,
      confidence: 0.84,
    },
    presentation: {
      theme: "blue-floral",
      transition: "pop",
      scaleFrom: 0.82,
      durationMs: 620,
    },
  });
}
