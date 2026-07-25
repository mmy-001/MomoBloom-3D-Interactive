import { useState } from "react";

import {
  InteractiveSpirit,
  MomoBloomScene,
  type MomoBloomModel,
  type PerformanceMode,
} from "../src";

type View = "scene" | MomoBloomModel;

const labels: Record<View, string> = {
  scene: "完整场景",
  spirit: "铃兰云朵精灵",
  "spirit-base": "云海太阳茶杯",
};

export function App() {
  const params = new URLSearchParams(window.location.search);
  const requestedView = params.get("view");
  const initialView: View =
    requestedView === "spirit" || requestedView === "spirit-base"
      ? requestedView
      : "scene";
  const initialPerformance: PerformanceMode =
    params.get("profile") === "quality" ||
    params.get("profile") === "smooth" ||
    params.get("profile") === "original"
      ? (params.get("profile") as "quality" | "smooth" | "original")
      : "auto";
  const [view, setView] = useState<View>(initialView);
  const [sound, setSound] = useState(true);
  const [performance, setPerformance] =
    useState<PerformanceMode>(initialPerformance);
  const [status, setStatus] = useState("正在载入模型");
  const useOriginal = params.get("source") === "original";
  const showSpirit = params.get("spirit") !== "off";

  if (params.get("embed") === "1") {
    return (
      <main className="embed-shell">
        <MomoBloomScene
          performance={initialPerformance}
          showSpirit={showSpirit}
          sound
          vibration
        />
      </main>
    );
  }

  return (
    <main className="demo-shell">
      <header className="demo-header">
        <div>
          <p className="demo-kicker">MomoBloom / tactile scene</p>
          <h1>触摸一朵云</h1>
        </div>
        <p className="demo-intro">
          轻触精灵，看它跳起回应；按住感受温度变化，拖动查看云朵与翅膀。
        </p>
      </header>

      <section className="demo-stage">
        <div className="demo-stage__glow" aria-hidden="true" />
        <div className={view === "scene" ? "demo-phone" : "demo-model"}>
          {view === "scene" ? (
            <MomoBloomScene
              onError={(error) => setStatus(error.message)}
              onReady={() => setStatus("两个模型已就绪")}
              performance={performance}
              sound={sound}
              vibration
            />
          ) : (
            <InteractiveSpirit
              height="100%"
              model={view}
              modelUrl={
                useOriginal ? `/models/original/${view}.glb` : undefined
              }
              onError={(error) => setStatus(error.message)}
              onReady={() => setStatus(`${labels[view]}已就绪`)}
              performance={performance}
              sound={sound}
              vibration
            />
          )}
        </div>
      </section>

      <aside className="demo-controls" aria-label="3D 场景控制">
        <nav className="demo-tabs" aria-label="选择场景">
          {(Object.keys(labels) as View[]).map((item) => (
            <button
              aria-pressed={view === item}
              className={view === item ? "is-active" : undefined}
              key={item}
              onClick={() => {
                setStatus("正在载入模型");
                setView(item);
              }}
              type="button"
            >
              {labels[item]}
            </button>
          ))}
        </nav>
        <div className="demo-meta">
          <span className="demo-status">
            <i aria-hidden="true" />
            {status}
          </span>
          <label>
            <input
              checked={performance === "quality"}
              onChange={(event) =>
                setPerformance(event.target.checked ? "quality" : "auto")
              }
              type="checkbox"
            />
            <span>原画质模式</span>
          </label>
          <label>
            <input
              checked={sound}
              onChange={(event) => setSound(event.target.checked)}
              type="checkbox"
            />
            <span>交互音效</span>
          </label>
        </div>
      </aside>
    </main>
  );
}
