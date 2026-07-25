const video = document.querySelector("#spirit-video");
const layer = document.querySelector(".spirit-layer");
const replay = document.querySelector("#replay");
const compare = document.querySelector("#compare");
const timing = document.querySelector("#timing");

function restartEntrance() {
  layer.style.animation = "none";
  video.pause();
  video.currentTime = 0;
  void layer.offsetWidth;
  layer.style.animation = "";
  void video.play();
}

video.addEventListener("loadedmetadata", () => {
  const playbackRate = Math.min(2.25, Math.max(1.12, video.duration / 7.2));
  video.playbackRate = playbackRate;
  timing.textContent = `${video.duration.toFixed(1)}s → 8.0s · ${playbackRate.toFixed(2)}×`;
  restartEntrance();
});

replay.addEventListener("click", restartEntrance);

compare.addEventListener("click", () => {
  const raw = document.body.classList.toggle("is-raw");
  compare.setAttribute("aria-pressed", String(raw));
  compare.textContent = raw ? "查看冷蓝匹配" : "查看原始颜色";
  restartEntrance();
});
