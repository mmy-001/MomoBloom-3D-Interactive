import { useCallback, useEffect, useRef, useState } from "react";
import {
  type ThreeEvent,
  useFrame,
  useThree,
} from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";
import { MeshoptDecoder } from "meshoptimizer";
import { needsNextInteractionFrame } from "../renderPolicy";
import { AchievementDecor } from "./AchievementDecor";
import {
  createJellyMaterial,
  type JellyMaterialHandle,
} from "./JellyMaterial";
import {
  PuffParticles,
  type PuffParticlesHandle,
} from "./PuffParticles";
import { playDuang } from "./jellyAudio";
import { stepSpring, type SpringState } from "./springDamper";
import {
  useEarShiver,
  useLongPressHeat,
  usePressDeform,
} from "./useLoopyInteractions";
export interface SpiritGLTFProps {
  modelUrl: string;
  scale?: number;
  fitSize?: number;
  interaction?: boolean;
  sound?: boolean;
  vibration?: boolean;
  decor?: boolean;
  jelly?: boolean;
  localJump?: boolean;
  maxJumpHeight?: number;
  onActivate?: () => void;
  onReady?: () => void;
  onError?: (error: Error) => void;
  onInteractionStateChange?: (state: "idle" | "active") => void;
}

interface LoadedModel {
  scene: THREE.Object3D;
  animations: THREE.AnimationClip[];
  jellyMaterials: JellyMaterialHandle[];
  halfHeight: number;
}

const GRAVITY = -9.0;
const FLOOR_Y = 0;
const BOUNCE_FACTOR = 0.75;
const MAX_BOUNCE_VELOCITY = 6.0;
const IMPACT_THRESHOLD = 0.5;
const REST_THRESHOLD = 0.6;

const SQUASH = new THREE.Vector3(1.2, 0.6, 1.2);
const STRETCH = new THREE.Vector3(0.9, 1.4, 0.9);
const REST_SCALE = new THREE.Vector3(1, 1, 1);

const SQUASH_DURATION = 0.08;
const STRETCH_DURATION = 0.12;

interface ImpactSequence {
  stage: "idle" | "squash" | "stretch" | "recover";
  elapsed: number;
}

export function JellyEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const previousEnvironment = scene.environment;
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const environmentTarget = pmrem.fromScene(room, 0.04);
    scene.environment = environmentTarget.texture;

    return () => {
      scene.environment = previousEnvironment;
      environmentTarget.dispose();
      room.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

function findMaterialHandle(
  handles: JellyMaterialHandle[],
  material: THREE.Material | THREE.Material[],
) {
  const firstMaterial = Array.isArray(material) ? material[0] : material;
  return handles.find((handle) => handle.material === firstMaterial) ?? null;
}

function prepareModel(
  sourceScene: THREE.Object3D,
  fitSize: number,
  jelly: boolean,
): Pick<LoadedModel, "scene" | "jellyMaterials" | "halfHeight"> {
  const scene = cloneSkeleton(sourceScene);
  scene.updateMatrixWorld(true);

  const initialBounds = new THREE.Box3().setFromObject(scene);
  const center = initialBounds.getCenter(new THREE.Vector3());
  scene.position.sub(center);
  scene.updateMatrixWorld(true);

  const centeredBounds = new THREE.Box3().setFromObject(scene);
  const size = centeredBounds.getSize(new THREE.Vector3());
  const maxSide = Math.max(size.x, size.y, size.z);
  const normalizationScale = maxSide > 0 ? fitSize / maxSide : 1;
  scene.scale.setScalar(normalizationScale);
  scene.updateMatrixWorld(true);

  const normalizedBounds = new THREE.Box3().setFromObject(scene);
  const normalizedSize = normalizedBounds.getSize(new THREE.Vector3());
  const materialCache = new Map<THREE.Material, JellyMaterialHandle>();
  const jellyMaterials: JellyMaterialHandle[] = [];

  scene.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;

    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;

    const convertMaterial = (source: THREE.Material) => {
      const existing = materialCache.get(source);
      if (existing) return existing.material;
      const handle = createJellyMaterial(source);
      materialCache.set(source, handle);
      jellyMaterials.push(handle);
      return handle.material;
    };

    if (jelly) {
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map(convertMaterial)
        : convertMaterial(mesh.material);
    }
  });

  return {
    scene,
    jellyMaterials,
    halfHeight: normalizedSize.y / 2,
  };
}

export function SpiritGLTF({
  modelUrl,
  scale = 1,
  fitSize = 1,
  interaction = true,
  sound = true,
  vibration = true,
  decor = true,
  jelly = true,
  localJump = true,
  maxJumpHeight = 0.5,
  onActivate,
  onReady,
  onError,
  onInteractionStateChange,
}: SpiritGLTFProps) {
  const rootScaleGroupRef = useRef<THREE.Group | null>(null);
  const jumpGroupRef = useRef<THREE.Group | null>(null);
  const deformGroupRef = useRef<THREE.Group | null>(null);
  const puffRef = useRef<PuffParticlesHandle | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const heldRef = useRef(false);
  const activeMeshRef = useRef<THREE.Mesh | null>(null);
  const activeHandleRef = useRef<JellyMaterialHandle | null>(null);
  const effectDeadlineRef = useRef(0);

  const jumpPositionRef = useRef(FLOOR_Y);
  const jumpVelocityRef = useRef(0);
  const impactRef = useRef<ImpactSequence>({ stage: "idle", elapsed: 0 });
  const scaleXRef = useRef<SpringState>({ value: 1, velocity: 0 });
  const scaleYRef = useRef<SpringState>({ value: 1, velocity: 0 });
  const scaleZRef = useRef<SpringState>({ value: 1, velocity: 0 });
  const topPointRef = useRef(new THREE.Vector3());

  const [model, setModel] = useState<LoadedModel | null>(null);
  const invalidate = useThree((state) => state.invalidate);
  const { beginPress, endPress, stepPress } = usePressDeform();
  const { beginHeat, endHeat, stepHeat } = useLongPressHeat();
  const { triggerShiver, stepShiver } = useEarShiver();

  const releaseInteraction = useCallback(() => {
    if (!heldRef.current) return;

    heldRef.current = false;
    activeMeshRef.current = null;
    activeHandleRef.current = null;
    endPress();
    endHeat();
    effectDeadlineRef.current = performance.now() + 2_500;
    invalidate();
    onInteractionStateChange?.("idle");
  }, [endHeat, endPress, invalidate, onInteractionStateChange]);

  useEffect(() => {
    window.addEventListener("pointerup", releaseInteraction);
    window.addEventListener("pointercancel", releaseInteraction);
    return () => {
      window.removeEventListener("pointerup", releaseInteraction);
      window.removeEventListener("pointercancel", releaseInteraction);
    };
  }, [releaseInteraction]);

  useEffect(() => {
    let cancelled = false;
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);

    loader.load(
      modelUrl,
      (gltf) => {
        if (cancelled) return;

        const prepared = prepareModel(gltf.scene, fitSize, jelly);
        const loaded: LoadedModel = {
          ...prepared,
          animations: gltf.animations ?? [],
        };

        if (loaded.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(loaded.scene);
          mixer.clipAction(loaded.animations[0]).play();
          mixerRef.current = mixer;
        }
        setModel(loaded);
        onReady?.();
      },
      undefined,
      (reason) => {
        if (!cancelled) {
          const error =
            reason instanceof Error
              ? reason
              : new Error(`Failed to load model: ${modelUrl}`);
          onError?.(error);
        }
      },
    );

    return () => {
      cancelled = true;
      mixerRef.current?.stopAllAction();
      mixerRef.current = null;
    };
  }, [fitSize, jelly, modelUrl, onError, onReady]);

  useEffect(() => {
    return () => {
      if (!model) return;
      model.jellyMaterials.forEach(({ material }) => material.dispose());
    };
  }, [model]);

  const handlePointerDown = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      if (!model || !interaction) return;
      event.stopPropagation();

      const mesh = event.object as THREE.Mesh;
      const handle = findMaterialHandle(model.jellyMaterials, mesh.material);
      heldRef.current = true;
      activeMeshRef.current = mesh;
      activeHandleRef.current = handle;
      if (handle) {
        const localPressPoint = mesh.worldToLocal(event.point.clone());
        beginPress(handle, localPressPoint);
        beginHeat();
      }
      triggerShiver();
      effectDeadlineRef.current = performance.now() + 4_000;
      invalidate();
      onInteractionStateChange?.("active");
      onActivate?.();

      if (localJump) {
        jumpVelocityRef.current = 3;
      }

      const jumpGroup = jumpGroupRef.current;
      if (jumpGroup) {
        topPointRef.current.set(0, model.halfHeight, 0);
        jumpGroup.localToWorld(topPointRef.current);
        puffRef.current?.burst(topPointRef.current);
      }

      if (sound) playDuang();
      if (
        vibration &&
        typeof navigator !== "undefined" &&
        navigator.vibrate
      ) {
        navigator.vibrate(35);
      }

      const target = event.target as EventTarget & {
        setPointerCapture?: (pointerId: number) => void;
      };
      target.setPointerCapture?.(event.pointerId);
    },
    [
      beginHeat,
      beginPress,
      interaction,
      invalidate,
      localJump,
      model,
      onActivate,
      onInteractionStateChange,
      sound,
      triggerShiver,
      vibration,
    ],
  );

  const handlePointerMove = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      if (!heldRef.current || !activeMeshRef.current || !activeHandleRef.current) {
        return;
      }
      const localPressPoint = activeMeshRef.current.worldToLocal(
        event.point.clone(),
      );
      activeHandleRef.current.uniforms.uPressPoint.value.copy(localPressPoint);
    },
    [],
  );

  const handlePointerUp = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      releaseInteraction();
      const target = event.target as EventTarget & {
        releasePointerCapture?: (pointerId: number) => void;
      };
      target.releasePointerCapture?.(event.pointerId);
    },
    [releaseInteraction],
  );

  useFrame((state, delta) => {
    if (!model) return;
    const safeDelta = Math.min(delta, 1 / 30);
    mixerRef.current?.update(safeDelta);

    stepPress(safeDelta);
    const heat = stepHeat(safeDelta);
    const wobble = stepShiver(safeDelta);

    for (const { uniforms } of model.jellyMaterials) {
      uniforms.uTime.value = state.clock.elapsedTime;
      uniforms.uHeat.value = heat;
      uniforms.uWobble.value = wobble;
    }

    let jumpPosition = jumpPositionRef.current;
    let jumpVelocity = jumpVelocityRef.current;

    if (jumpPosition > FLOOR_Y || Math.abs(jumpVelocity) > 0) {
      jumpVelocity += GRAVITY * safeDelta;
      jumpPosition += jumpVelocity * safeDelta;

      if (jumpPosition >= maxJumpHeight && jumpVelocity > 0) {
        jumpPosition = maxJumpHeight;
        jumpVelocity = 0;
      } else if (jumpPosition <= FLOOR_Y) {
        const impactVelocity = Math.abs(jumpVelocity);
        jumpPosition = FLOOR_Y;

        if (impactVelocity >= IMPACT_THRESHOLD) {
          impactRef.current = { stage: "squash", elapsed: 0 };
        }

        const bounceVelocity = Math.min(
          impactVelocity * BOUNCE_FACTOR,
          MAX_BOUNCE_VELOCITY,
        );
        jumpVelocity =
          bounceVelocity < REST_THRESHOLD ? 0 : bounceVelocity;
      }
    }

    jumpPositionRef.current = jumpPosition;
    jumpVelocityRef.current = jumpVelocity;
    if (jumpGroupRef.current) {
      jumpGroupRef.current.position.y = jumpPosition;
    }

    const impact = impactRef.current;
    impact.elapsed += safeDelta;
    let targetScale = REST_SCALE;

    if (impact.stage === "squash") {
      targetScale = SQUASH;
      if (impact.elapsed >= SQUASH_DURATION) {
        impact.stage = "stretch";
        impact.elapsed = 0;
      }
    } else if (impact.stage === "stretch") {
      targetScale = STRETCH;
      if (impact.elapsed >= STRETCH_DURATION) {
        impact.stage = "recover";
        impact.elapsed = 0;
      }
    } else if (impact.stage === "recover") {
      targetScale = REST_SCALE;
      const settled =
        Math.abs(scaleXRef.current.value - 1) < 0.002 &&
        Math.abs(scaleYRef.current.value - 1) < 0.002 &&
        Math.abs(scaleZRef.current.value - 1) < 0.002 &&
        Math.abs(scaleXRef.current.velocity) < 0.01 &&
        Math.abs(scaleYRef.current.velocity) < 0.01 &&
        Math.abs(scaleZRef.current.velocity) < 0.01;
      if (settled) {
        impact.stage = "idle";
      }
    }

    scaleXRef.current = stepSpring(
      scaleXRef.current,
      targetScale.x,
      safeDelta,
    );
    scaleYRef.current = stepSpring(
      scaleYRef.current,
      targetScale.y,
      safeDelta,
    );
    scaleZRef.current = stepSpring(
      scaleZRef.current,
      targetScale.z,
      safeDelta,
    );

    if (deformGroupRef.current) {
      deformGroupRef.current.scale.set(
        scaleXRef.current.value,
        scaleYRef.current.value,
        scaleZRef.current.value,
      );
    }

    if (
      interaction &&
      needsNextInteractionFrame({
        held: heldRef.current,
        jumpPosition,
        jumpVelocity,
        impactStage: impact.stage,
        now: performance.now(),
        effectDeadline: effectDeadlineRef.current,
      })
    ) {
      invalidate();
    }
  });

  if (!model) return null;

  return (
    <>
      <group ref={rootScaleGroupRef} scale={scale}>
        <group ref={jumpGroupRef} position-y={FLOOR_Y}>
          <group
            ref={deformGroupRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={releaseInteraction}
            onPointerOver={() => {
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              document.body.style.cursor = "";
            }}
          >
            <primitive object={model.scene} />
          </group>
          {decor && <AchievementDecor topY={model.halfHeight} />}
        </group>
      </group>
      {interaction && <PuffParticles ref={puffRef} />}
    </>
  );
}
