import {
  processTranscript,
  SAMPLE_TRANSCRIPT,
} from "./diary-service.mjs";
import {
  createDiaryEntry,
  readDiaryEntries,
  saveDiaryEntry,
} from "./diary-storage.mjs";
import {
  getDiaryBodySize,
  getDiaryTitleSize,
  getGlyphStyle,
  getParagraphGlyphStyle,
} from "./layout.mjs";

const elements = {
  button: document.querySelector("#generate-card"),
  buttonLabel: document.querySelector(".button-label"),
  title: document.querySelector("#card-title"),
  body: document.querySelector("#card-body"),
  signature: document.querySelector("#card-signature"),
  paperMessage: document.querySelector("#paper-message"),
  paper: document.querySelector(".paper-content"),
  status: document.querySelector("#status"),
  sourceBadge: document.querySelector("#source-badge"),
  savedCount: document.querySelector("#saved-count"),
  jsonDrawer: document.querySelector("#json-drawer"),
  jsonOutput: document.querySelector("#json-output"),
};

const wait = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

function storedCount() {
  return readDiaryEntries(localStorage).length;
}

window.__VOICE_DIARY_STATE__ = {
  status: "idle",
  source: null,
  renderedTitle: null,
  savedId: null,
  storedCount: storedCount(),
  promptVersion: null,
  cleanedTranscript: null,
};

function setState(status, details = {}) {
  window.__VOICE_DIARY_STATE__ = {
    ...window.__VOICE_DIARY_STATE__,
    ...details,
    status,
  };
  document.body.dataset.state = status;
}

function updateSavedCount(count = storedCount()) {
  elements.savedCount.textContent = `已保存 ${count} 篇`;
  return count;
}

function clearCard() {
  elements.title.replaceChildren();
  elements.body.replaceChildren();
  elements.signature.textContent = "";
  elements.paperMessage.textContent = "";
  elements.paper.classList.remove("is-entering", "is-written");
  elements.jsonDrawer.hidden = true;
  elements.jsonDrawer.open = false;
  elements.jsonOutput.textContent = "";
}

function glyphSpan(character, style, className = "glyph") {
  const span = document.createElement("span");
  span.className = className;
  span.textContent = character;
  span.style.setProperty("--rotate", `${style.rotate.toFixed(2)}deg`);
  span.style.setProperty("--offset-y", `${style.offsetY.toFixed(2)}px`);
  span.style.setProperty("--ink-opacity", style.opacity.toFixed(3));
  span.style.setProperty("--delay", `${style.delay}ms`);
  return span;
}

function renderTitle(title) {
  const titleSize = getDiaryTitleSize(title);
  elements.title.style.setProperty(
    "--title-size",
    `${(titleSize / 5.86).toFixed(2)}cqw`,
  );

  Array.from(title).forEach((character, index) => {
    elements.title.append(glyphSpan(character, getGlyphStyle(index, 41)));
  });
}

function renderContent(lines) {
  const bodySize = getDiaryBodySize(lines);
  elements.body.style.setProperty(
    "--body-size",
    `${(bodySize / 5.86).toFixed(2)}cqw`,
  );

  let glyphIndex = 0;
  lines.forEach((line, lineIndex) => {
    const paragraph = document.createElement("p");
    paragraph.className = "card-paragraph";
    paragraph.setAttribute("aria-label", line);

    Array.from(line).forEach((character) => {
      paragraph.append(
        glyphSpan(
          character,
          getParagraphGlyphStyle(glyphIndex, 53 + lineIndex),
          "glyph body-glyph",
        ),
      );
      glyphIndex += 1;
    });
    elements.body.append(paragraph);
  });
  return glyphIndex;
}

async function renderDiary(card) {
  const { diary, presentation } = card;
  renderTitle(diary.title);
  const bodyGlyphCount = renderContent(diary.content);
  elements.signature.textContent = diary.signature;
  elements.paper.style.setProperty("--scale-from", presentation.scaleFrom);
  elements.paper.style.setProperty(
    "--pop-duration",
    `${presentation.durationMs}ms`,
  );
  elements.paper.style.setProperty(
    "--signature-delay",
    `${720 + bodyGlyphCount * 38}ms`,
  );

  await document.fonts.load('58px "Ma Shan Zheng"', diary.title);
  await document.fonts.ready;
  elements.paper.classList.add("is-entering");
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  );
  elements.paper.classList.add("is-written");
}

function showJson(card) {
  elements.jsonOutput.textContent = JSON.stringify(card, null, 2);
  elements.jsonDrawer.hidden = false;
}

async function generateDiary() {
  clearCard();
  setState("preparing", {
    source: null,
    renderedTitle: null,
    savedId: null,
    promptVersion: null,
    cleanedTranscript: null,
  });
  elements.button.disabled = true;
  elements.buttonLabel.textContent = "正在整理语音";
  elements.sourceBadge.textContent = "语音预处理";
  elements.status.textContent = "正在去除口水词并保留原始语义……";

  try {
    await wait(180);
    let requestEnvelope;
    setState("refining");
    elements.buttonLabel.textContent = "正在提纯日记";
    elements.sourceBadge.textContent = "Prompt v1";
    elements.status.textContent = "Prompt 已封装，等待结构化 JSON……";

    const card = await processTranscript(SAMPLE_TRANSCRIPT, {
      onRequest: (request) => {
        requestEnvelope = request;
      },
    });

    setState("rendering", {
      source: card.source,
      renderedTitle: card.diary.title,
      promptVersion: requestEnvelope?.promptVersion ?? null,
      cleanedTranscript: requestEnvelope?.cleanedTranscript ?? null,
    });
    elements.buttonLabel.textContent = "正在写入纸张";
    elements.sourceBadge.textContent = "JSON 已校验";
    elements.status.textContent = "字号与排版已计算，正在落笔……";
    showJson(card);
    await renderDiary(card);

    let entry;
    let count = storedCount();
    try {
      entry = createDiaryEntry(card);
      count = saveDiaryEntry(localStorage, entry).length;
      elements.status.textContent = "日记已生成并保存到本地。";
    } catch {
      elements.status.textContent = "日记已生成，但浏览器未能保存。";
    }

    updateSavedCount(count);
    setState("saved", {
      savedId: entry?.id ?? null,
      storedCount: count,
    });
    elements.sourceBadge.textContent = "本地模拟 JSON";
    elements.buttonLabel.textContent = "再生成一篇";
  } catch (error) {
    setState("error", {
      source: null,
      renderedTitle: null,
      savedId: null,
    });
    elements.paperMessage.textContent =
      error instanceof Error ? error.message : "日记生成失败，请重试";
    elements.status.textContent = "没有得到合法的日记 JSON，请重新尝试。";
    elements.sourceBadge.textContent = "处理失败";
    elements.buttonLabel.textContent = "重新生成";
  } finally {
    elements.button.disabled = false;
  }
}

elements.button.addEventListener("click", generateDiary);
updateSavedCount();
setState("idle");
