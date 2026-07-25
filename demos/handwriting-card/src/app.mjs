import { formatCardData, getMockModelResponse } from "./data.mjs";
import {
  getGlyphStyle,
  getParagraphGlyphStyle,
  getTitleSize,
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
};

window.__CARD_DEMO_STATE__ = {
  status: "idle",
  source: null,
  renderedTitle: null,
};

function setState(status, details = {}) {
  window.__CARD_DEMO_STATE__ = {
    ...window.__CARD_DEMO_STATE__,
    ...details,
    status,
  };
  document.body.dataset.state = status;
}

function clearCard() {
  elements.title.replaceChildren();
  elements.body.replaceChildren();
  elements.signature.textContent = "";
  elements.paperMessage.textContent = "";
  elements.paper.classList.remove("is-written");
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
  const titleSize = getTitleSize(title);
  elements.title.style.setProperty(
    "--title-size",
    `${(titleSize / 5.92).toFixed(2)}cqw`,
  );
  Array.from(title).forEach((character, index) => {
    elements.title.append(glyphSpan(character, getGlyphStyle(index, 17)));
  });
}

function renderContent(lines) {
  let glyphIndex = 0;
  lines.forEach((line, lineIndex) => {
    const paragraph = document.createElement("p");
    paragraph.className = "card-paragraph";
    paragraph.setAttribute("aria-label", line);

    Array.from(line).forEach((character) => {
      paragraph.append(
        glyphSpan(
          character,
          getParagraphGlyphStyle(glyphIndex, 29 + lineIndex),
          "glyph body-glyph",
        ),
      );
      glyphIndex += 1;
    });
    elements.body.append(paragraph);
  });
}

async function renderCard(data) {
  renderTitle(data.title);
  renderContent(data.content);
  elements.signature.textContent = data.signature;
  await document.fonts.load('58px "Ma Shan Zheng"', data.title);
  await document.fonts.ready;
  elements.paper.classList.add("is-written");
}

async function generateCard() {
  clearCard();
  setState("loading", { source: null, renderedTitle: null });
  elements.button.disabled = true;
  elements.buttonLabel.textContent = "正在读取数据";
  elements.status.textContent = "本地数据已返回，正在格式化并落笔……";

  try {
    const response = await getMockModelResponse();
    const data = formatCardData(response);
    await renderCard(data);

    setState("rendered", {
      source: data.source,
      renderedTitle: data.title,
    });
    elements.status.textContent = "生成完成 · 数据来源：本地预生成";
    elements.buttonLabel.textContent = "重新生成";
  } catch (error) {
    setState("error", { source: null, renderedTitle: null });
    elements.paperMessage.textContent =
      error instanceof Error ? error.message : "生成失败，请重试";
    elements.status.textContent = "数据没有正确生成，请重新尝试。";
    elements.buttonLabel.textContent = "重新生成";
  } finally {
    elements.button.disabled = false;
  }
}

elements.button.addEventListener("click", generateCard);
setState("idle");
