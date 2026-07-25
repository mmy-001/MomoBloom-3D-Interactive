import { clamp } from "./motion.mjs";
import {
  afterimageFrames,
  bloomFrame,
  playbackDuration,
} from "./sequencing.mjs";

const canvas = document.querySelector("#flower-stage");
const context = canvas.getContext("2d", { alpha: false });
const status = document.querySelector("#load-status");
const statusLine = status.closest(".status-line");
const flowerNumber = document.querySelector("#flower-number");
const flowerButtons = [...document.querySelectorAll("[data-flower]")];

const START_FRAME = 0;
const PLAYBACK_RATE = 1.2;
const AFTERIMAGE_ALPHA = [0.14, 0.08, 0.04, 0.02];
const flowers = {
  purple: {
    directory: "frames",
    label: "紫晶花",
    number: "01",
    background: "#efedef",
  },
  pink: {
    directory: "pink-frames",
    label: "粉晶花",
    number: "02",
    background: "#efedef",
  },
};

const scene = {
  width: window.innerWidth,
  height: window.innerHeight,
  dpr: 1,
  selected: "purple",
  sets: new Map(),
  bloomStartedAt: null,
  pointerDown: null,
};

function setStatus(message, mode) {
  status.textContent = message;
  statusLine.classList.toggle("is-ready", mode === "ready");
  statusLine.classList.toggle("is-error", mode === "error");
}

function resize() {
  scene.width = window.innerWidth;
  scene.height = window.innerHeight;
  scene.dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(scene.width * scene.dpr);
  canvas.height = Math.round(scene.height * scene.dpr);
  canvas.style.width = `${scene.width}px`;
  canvas.style.height = `${scene.height}px`;
  context.setTransform(scene.dpr, 0, 0, scene.dpr, 0, 0);
}

async function loadFlower(key) {
  if (scene.sets.has(key)) return scene.sets.get(key);
  const flower = flowers[key];
  setStatus(`正在准备${flower.label}帧…`);

  const response = await fetch(`./assets/${flower.directory}/manifest.json`);
  if (!response.ok) throw new Error(`${flower.label}帧清单加载失败（${response.status}）`);
  const manifest = await response.json();
  const frames = [];

  for (const [index, file] of manifest.files.entries()) {
    const frameResponse = await fetch(`./assets/${flower.directory}/${file}`);
    if (!frameResponse.ok) {
      throw new Error(`${flower.label}第 ${index + 1} 帧加载失败`);
    }
    frames.push(await createImageBitmap(await frameResponse.blob()));
    setStatus(`正在准备${flower.label} ${index + 1} / ${manifest.frameCount}…`);
  }

  const set = { frames, manifest };
  for (const [loadedKey, loadedSet] of scene.sets) {
    if (loadedKey === key) continue;
    loadedSet.frames.forEach((frame) => frame.close());
    scene.sets.delete(loadedKey);
  }
  scene.sets.set(key, set);
  return set;
}

async function selectFlower(key) {
  if (!flowers[key]) return;
  scene.selected = key;
  scene.bloomStartedAt = null;
  flowerButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.flower === key));
  });
  const flower = flowers[key];
  flowerNumber.textContent = `${flower.number} / ${flower.label}`;

  try {
    await loadFlower(key);
    if (scene.selected === key) {
      setStatus(`${flower.label}已就绪 · 点击画面让它盛开`, "ready");
    }
  } catch (error) {
    console.error(error);
    setStatus(`${error.message}。请刷新页面重试。`, "error");
  }
}

function handlePointerDown(event) {
  scene.pointerDown = {
    x: event.clientX,
    y: event.clientY,
    time: performance.now(),
  };
  canvas.setPointerCapture?.(event.pointerId);
}

function handlePointerUp(event) {
  const start = scene.pointerDown;
  scene.pointerDown = null;
  canvas.releasePointerCapture?.(event.pointerId);
  if (!start || !scene.sets.has(scene.selected)) return;

  const distance = Math.hypot(event.clientX - start.x, event.clientY - start.y);
  const elapsed = performance.now() - start.time;
  if (distance < 14 && elapsed < 650) {
    scene.bloomStartedAt = performance.now();
  }
}

function render(now) {
  const flower = flowers[scene.selected];
  context.fillStyle = flower.background;
  context.fillRect(0, 0, scene.width, scene.height);

  const set = scene.sets.get(scene.selected);
  if (set) {
    const elapsed =
      scene.bloomStartedAt === null ? 0 : now - scene.bloomStartedAt;
    const animationDuration = playbackDuration(
      set.manifest.duration,
      PLAYBACK_RATE,
    );
    const index =
      scene.bloomStartedAt === null
        ? START_FRAME
        : bloomFrame(
            elapsed,
            START_FRAME,
            set.frames.length - 1,
            animationDuration,
          );
    const image = set.frames[index];
    const progress = clamp(elapsed / animationDuration, 0, 1);
    const baseSize = clamp(
      Math.min(scene.width * 0.86, scene.height * 0.82),
      330,
      720,
    );
    const scale = scene.bloomStartedAt === null ? 0.84 : 0.84 + progress * 0.16;
    const size = baseSize * scale;
    const left = scene.width / 2 - size / 2;
    const top = scene.height / 2 - size / 2 + 18;
    context.drawImage(image, left, top, size, size);

    if (scene.bloomStartedAt !== null && progress < 1) {
      const ghostFade = 1 - clamp((progress - 0.78) / 0.22, 0, 1);
      const ghosts = afterimageFrames(index, AFTERIMAGE_ALPHA.length);
      context.save();
      context.globalCompositeOperation = "multiply";
      ghosts.forEach((frame, ghostIndex) => {
        context.globalAlpha = AFTERIMAGE_ALPHA[ghostIndex] * ghostFade;
        context.drawImage(set.frames[frame], left, top, size, size);
      });
      context.restore();
    }
  }

  requestAnimationFrame(render);
}

flowerButtons.forEach((button) => {
  button.addEventListener("click", () => selectFlower(button.dataset.flower));
});
canvas.addEventListener("pointerdown", handlePointerDown);
canvas.addEventListener("pointerup", handlePointerUp);
canvas.addEventListener("pointercancel", () => {
  scene.pointerDown = null;
});
window.addEventListener("resize", resize);

resize();
selectFlower("purple");
requestAnimationFrame(render);
