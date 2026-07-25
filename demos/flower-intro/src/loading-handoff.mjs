import { resolveHandoffPhase, stageCopy } from "./handoff-state.mjs";

const preview = document.querySelector("#handoff-preview");
const video = document.querySelector("#spirit-video");
const loadingCopy = document.querySelector("#loading-copy");
const status = document.querySelector("#handoff-status");
const slowButton = document.querySelector("#slow-mode");
const fastButton = document.querySelector("#fast-mode");
const retryButton = document.querySelector("#retry");

const timelines = {
  slow: [
    [0, "fetching"],
    [3200, "parsing"],
    [6200, "compiling"],
    [10400, "ready"],
  ],
  fast: [
    [0, "fetching"],
    [1300, "parsing"],
    [2900, "compiling"],
    [4700, "ready"],
  ],
};

const state = {
  mode: "slow",
  introEnded: false,
  sceneStatus: "fetching",
  timers: [],
};

function announce(message) {
  status.textContent = message;
}

function render() {
  const phase = resolveHandoffPhase(state);
  preview.dataset.phase = phase;
  preview.dataset.stage = state.sceneStatus;

  if (phase === "loading") {
    const copy = stageCopy(state.sceneStatus);
    loadingCopy.textContent = copy;
    announce(copy);
  } else if (phase === "scene") {
    announce("3D 场景已准备完成");
  } else if (phase === "error") {
    announce("精灵空间加载失败，可以重新连接");
  } else {
    announce("正在播放开场动画");
  }
}

function clearTimeline() {
  state.timers.forEach(clearTimeout);
  state.timers = [];
}

function scheduleScene(mode) {
  clearTimeline();
  for (const [delay, sceneStatus] of timelines[mode]) {
    state.timers.push(
      setTimeout(() => {
        state.sceneStatus = sceneStatus;
        render();
      }, delay),
    );
  }
}

function restart(mode = state.mode) {
  state.mode = mode;
  state.introEnded = false;
  state.sceneStatus = "fetching";
  slowButton.classList.toggle("is-active", mode === "slow");
  fastButton.classList.toggle("is-active", mode === "fast");
  video.pause();
  video.currentTime = 0;
  scheduleScene(mode);
  render();
  void video.play();
}

video.addEventListener("loadedmetadata", () => {
  video.playbackRate = Math.min(2.25, Math.max(1.12, video.duration / 7.2));
  restart();
}, { once: true });

video.addEventListener("ended", () => {
  state.introEnded = true;
  render();
});

video.addEventListener("error", () => {
  state.introEnded = true;
  render();
});

slowButton.addEventListener("click", () => restart("slow"));
fastButton.addEventListener("click", () => restart("fast"));
retryButton.addEventListener("click", () => restart(state.mode));

if (video.readyState >= 1) {
  video.dispatchEvent(new Event("loadedmetadata"));
}
