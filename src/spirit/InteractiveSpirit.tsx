import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useCallback, useMemo, useState } from "react";
import * as THREE from "three";

import { resolveModelAsset } from "../assets";
import { getDprRange } from "../renderPolicy";
import type { MomoBloomModel, PerformanceMode } from "../types";
import { JellyEnvironment, SpiritGLTF } from "./SpiritGLTF";
import "./InteractiveSpirit.css";

export interface InteractiveSpiritProps {
  model: MomoBloomModel;
  modelUrl?: string;
  width?: number | string;
  height?: number | string;
  interaction?: boolean;
  sound?: boolean;
  vibration?: boolean;
  performance?: PerformanceMode;
  className?: string;
  onReady?: () => void;
  onError?: (error: Error) => void;
}

export function InteractiveSpirit({
  model,
  modelUrl,
  width = "100%",
  height = 520,
  interaction = true,
  sound = true,
  vibration = true,
  performance = "auto",
  className,
  onReady,
  onError,
}: InteractiveSpiritProps) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [interactionState, setInteractionState] = useState<
    "idle" | "active"
  >("idle");
  const assetProfile =
    performance === "quality" ||
    performance === "smooth" ||
    performance === "original"
      ? performance
      : "balanced";
  const resolvedUrl = useMemo(
    () => modelUrl ?? resolveModelAsset(model, assetProfile),
    [assetProfile, model, modelUrl],
  );
  const handleReady = useCallback(() => {
    setStatus("ready");
    onReady?.();
  }, [onReady]);
  const handleError = useCallback(
    (error: Error) => {
      setStatus("error");
      onError?.(error);
    },
    [onError],
  );

  return (
    <div
      className={["momo-interactive-spirit", className]
        .filter(Boolean)
        .join(" ")}
      data-interaction-state={interactionState}
      data-model-id={model}
      data-model-status={status}
      style={{ width, height }}
    >
      <Canvas
        camera={{ position: [0, 0.1, 3.1], fov: 40 }}
        dpr={getDprRange(performance)}
        frameloop="demand"
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          gl.outputColorSpace = THREE.SRGBColorSpace;
        }}
      >
        <JellyEnvironment />
        <ambientLight intensity={0.75} />
        <hemisphereLight
          intensity={0.65}
          color="#f5fbff"
          groundColor="#6988a4"
        />
        <directionalLight
          position={[2.5, 4, 4]}
          intensity={1.5}
          color="#eff9ff"
        />
        <pointLight
          position={[-2, 1, 2]}
          intensity={0.9}
          color="#bcdcff"
        />
        <Suspense fallback={null}>
          <SpiritGLTF
            modelUrl={resolvedUrl}
            interaction={interaction}
            sound={sound}
            vibration={vibration}
            decor={model === "spirit"}
            jelly={model === "spirit"}
            onReady={handleReady}
            onError={handleError}
            onInteractionStateChange={setInteractionState}
          />
        </Suspense>
        <OrbitControls
          enableDamping
          enablePan={false}
          enableZoom={false}
          minPolarAngle={Math.PI / 2.5}
          maxPolarAngle={Math.PI / 1.7}
          rotateSpeed={0.6}
        />
      </Canvas>
      {status === "loading" && (
        <div className="momo-model-status" aria-live="polite">
          正在唤醒 3D 模型…
        </div>
      )}
      {status === "error" && (
        <div className="momo-model-status momo-model-status--error">
          模型加载失败：{model}
        </div>
      )}
    </div>
  );
}
