import { ContactShadows } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";

import { resolveBackgroundAsset, resolveModelAsset } from "../assets";
import { getDprRange } from "../renderPolicy";
import type { MomoBloomModel, PerformanceMode } from "../types";
import { JellyEnvironment, SpiritGLTF } from "../spirit/SpiritGLTF";
import {
  anchorToWorld,
  computeDesignZoom,
  MODEL_ANCHORS,
} from "./sceneLayout";
import { getSceneModels } from "./sceneModels";
import {
  CoupledModelRig,
  type CoupledModelRigHandle,
} from "./CoupledModelRig";
import { worldDistanceToLocal } from "./coupledMotion";
import { SceneRotationRig } from "./SceneRotationRig";
import "./MomoBloomScene.css";

type ModelStatus = "loading" | "ready" | "error";
const SPIRIT_LOCAL_JUMP_HEIGHT = worldDistanceToLocal(
  0.3,
  MODEL_ANCHORS.spirit.scale,
);

export interface MomoBloomSceneProps {
  backgroundUrl?: string;
  sound?: boolean;
  vibration?: boolean;
  performance?: PerformanceMode;
  showSpirit?: boolean;
  className?: string;
  onReady?: () => void;
  onError?: (error: Error) => void;
}

function DesignCamera() {
  const { camera, size } = useThree();

  useLayoutEffect(() => {
    if (!(camera instanceof THREE.OrthographicCamera)) return;

    camera.zoom = computeDesignZoom(size.width, size.height);
    camera.updateProjectionMatrix();
  }, [camera, size.height, size.width]);

  return null;
}

export function MomoBloomScene({
  backgroundUrl,
  sound = true,
  vibration = true,
  performance = "auto",
  showSpirit = true,
  className,
  onReady,
  onError,
}: MomoBloomSceneProps) {
  const [statuses, setStatuses] = useState<Record<MomoBloomModel, ModelStatus>>({
    spirit: "loading",
    "spirit-base": "loading",
  });
  const [interactionState, setInteractionState] = useState<"idle" | "active">(
    "idle",
  );
  const readyNotifiedRef = useRef(false);
  const carrierRef = useRef<CoupledModelRigHandle | null>(null);
  const onReadyRef = useRef(onReady);
  const onErrorRef = useRef(onError);
  onReadyRef.current = onReady;
  onErrorRef.current = onError;
  const sceneModels = getSceneModels(showSpirit);
  const resolvedBackground = useMemo(
    () => backgroundUrl ?? resolveBackgroundAsset(),
    [backgroundUrl],
  );
  const assetProfile =
    performance === "quality" ||
    performance === "smooth" ||
    performance === "original"
      ? performance
      : "balanced";
  const spiritUrl = useMemo(
    () => resolveModelAsset("spirit", assetProfile),
    [assetProfile],
  );
  const cupUrl = useMemo(
    () => resolveModelAsset("spirit-base", assetProfile),
    [assetProfile],
  );

  const markReady = useCallback((model: MomoBloomModel) => {
    setStatuses((current) => ({ ...current, [model]: "ready" }));
  }, []);
  const markError = useCallback((model: MomoBloomModel, error: Error) => {
    setStatuses((current) => ({ ...current, [model]: "error" }));
    onErrorRef.current?.(error);
  }, []);
  const markSpiritReady = useCallback(() => markReady("spirit"), [markReady]);
  const markCupReady = useCallback(
    () => markReady("spirit-base"),
    [markReady],
  );
  const markSpiritError = useCallback(
    (error: Error) => markError("spirit", error),
    [markError],
  );
  const markCupError = useCallback(
    (error: Error) => markError("spirit-base", error),
    [markError],
  );
  const triggerCarrierJump = useCallback(() => {
    carrierRef.current?.jump();
  }, []);

  useEffect(() => {
    if (
      !readyNotifiedRef.current &&
      sceneModels.every((model) => statuses[model] === "ready")
    ) {
      readyNotifiedRef.current = true;
      onReadyRef.current?.();
    }
  }, [sceneModels, statuses]);

  return (
    <section
      className={["momo-bloom-scene", className].filter(Boolean).join(" ")}
      data-interaction-state={interactionState}
      data-momo-bloom-scene
    >
      <img
        alt=""
        aria-hidden="true"
        className="momo-bloom-scene__background"
        draggable={false}
        src={resolvedBackground}
      />
      <div className="momo-bloom-scene__screen">
        <Canvas
          frameloop="demand"
          orthographic
          camera={{ position: [0, 0, 10], zoom: 100, near: 0.01, far: 50 }}
          dpr={getDprRange(performance)}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
          }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.08;
            gl.outputColorSpace = THREE.SRGBColorSpace;
          }}
        >
          <DesignCamera />
          <JellyEnvironment />
          <ambientLight intensity={0.72} color="#e8f5ff" />
          <hemisphereLight
            intensity={0.9}
            color="#effaff"
            groundColor="#6f91ad"
          />
          <directionalLight
            position={[4.5, 6, 7]}
            intensity={2}
            color="#f6fbff"
          />
          <pointLight
            position={[-4, 2, 4]}
            intensity={0.65}
            color="#91c9ff"
          />
          <Suspense fallback={null}>
            <SceneRotationRig>
              <CoupledModelRig ref={carrierRef}>
                {showSpirit && (
                  <group
                    position={anchorToWorld("spirit")}
                    scale={MODEL_ANCHORS.spirit.scale}
                  >
                    <SpiritGLTF
                      decor={false}
                      fitSize={1}
                      maxJumpHeight={SPIRIT_LOCAL_JUMP_HEIGHT}
                      modelUrl={spiritUrl}
                      onError={markSpiritError}
                      onInteractionStateChange={setInteractionState}
                      onReady={markSpiritReady}
                      sound={sound}
                      vibration={vibration}
                    />
                  </group>
                )}
                <group
                  position={anchorToWorld("spirit-base")}
                  rotation={[0, -0.08, 0]}
                  scale={MODEL_ANCHORS["spirit-base"].scale}
                >
                  <SpiritGLTF
                    decor={false}
                    fitSize={1}
                    jelly={false}
                    localJump={false}
                    modelUrl={cupUrl}
                    onActivate={triggerCarrierJump}
                    onError={markCupError}
                    onInteractionStateChange={setInteractionState}
                    onReady={markCupReady}
                    sound={sound}
                    vibration={vibration}
                  />
                </group>
              </CoupledModelRig>
            </SceneRotationRig>
            <ContactShadows
              blur={2.8}
              far={6}
              frames={1}
              opacity={0.28}
              position={[0.08, -5.15, -0.1]}
              scale={7}
            />
          </Suspense>
        </Canvas>
      </div>
      <div className="momo-bloom-scene__hint" aria-hidden="true">
        <span>轻触回应</span>
        <i />
        <span>拖动旋转</span>
      </div>
      {sceneModels.map((model) => (
        <span
          data-model-id={model}
          data-model-status={statuses[model]}
          hidden
          key={model}
        />
      ))}
      {Object.values(statuses).includes("error") && (
        <div className="momo-bloom-scene__error" role="alert">
          3D 模型加载失败，请检查本地资源路径。
        </div>
      )}
    </section>
  );
}
