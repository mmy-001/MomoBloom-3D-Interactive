const COPY = {
  fetching: "正在连接精灵空间",
  parsing: "正在准备水晶材质",
  compiling: "正在点亮第一帧",
};

export function resolveHandoffPhase({ introEnded, sceneStatus }) {
  if (!introEnded) return "intro";
  if (sceneStatus === "ready") return "scene";
  if (sceneStatus === "error") return "error";
  return "loading";
}

export function stageCopy(sceneStatus) {
  return COPY[sceneStatus] ?? COPY.fetching;
}
