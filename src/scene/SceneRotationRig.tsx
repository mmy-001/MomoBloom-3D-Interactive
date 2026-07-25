import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import {
  type PropsWithChildren,
  useCallback,
  useEffect,
  useRef,
} from "react";
import * as THREE from "three";

import {
  applyDragRotation,
  type DragMomentum,
  isRotationSettled,
  isMomentumSettled,
  momentumFromDrag,
  stepRotationMomentum,
  type DragRotation,
} from "./dragRotation";

const ROTATION_DAMPING = 14;

export function SceneRotationRig({ children }: PropsWithChildren) {
  const groupRef = useRef<THREE.Group | null>(null);
  const draggingRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);
  const previousPointRef = useRef({ x: 0, y: 0 });
  const previousTimestampRef = useRef(0);
  const targetRef = useRef<DragRotation>({ pitch: 0, yaw: 0 });
  const momentumRef = useRef<DragMomentum>({ pitch: 0, yaw: 0 });
  const invalidate = useThree((state) => state.invalidate);

  const releasePointer = useCallback(() => {
    draggingRef.current = false;
    pointerIdRef.current = null;
    document.body.style.cursor = "";
    invalidate();
  }, [invalidate]);

  useEffect(() => {
    window.addEventListener("pointerup", releasePointer);
    window.addEventListener("pointercancel", releasePointer);
    return () => {
      window.removeEventListener("pointerup", releasePointer);
      window.removeEventListener("pointercancel", releasePointer);
      document.body.style.cursor = "";
    };
  }, [releasePointer]);

  const handlePointerDown = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      draggingRef.current = true;
      pointerIdRef.current = event.pointerId;
      previousPointRef.current = {
        x: event.nativeEvent.clientX,
        y: event.nativeEvent.clientY,
      };
      previousTimestampRef.current = performance.now();
      momentumRef.current = { pitch: 0, yaw: 0 };
      document.body.style.cursor = "grabbing";
      const target = event.target as EventTarget & {
        setPointerCapture?: (pointerId: number) => void;
      };
      target.setPointerCapture?.(event.pointerId);
      invalidate();
    },
    [invalidate],
  );

  const handlePointerMove = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      if (
        !draggingRef.current ||
        pointerIdRef.current !== event.pointerId
      ) {
        return;
      }

      event.stopPropagation();
      const nextPoint = {
        x: event.nativeEvent.clientX,
        y: event.nativeEvent.clientY,
      };
      const now = performance.now();
      const deltaX = nextPoint.x - previousPointRef.current.x;
      const deltaY = nextPoint.y - previousPointRef.current.y;
      targetRef.current = applyDragRotation(
        targetRef.current,
        deltaX,
        deltaY,
      );
      momentumRef.current = momentumFromDrag(
        deltaX,
        deltaY,
        (now - previousTimestampRef.current) / 1000,
      );
      previousPointRef.current = nextPoint;
      previousTimestampRef.current = now;
      invalidate();
    },
    [invalidate],
  );

  const handlePointerUp = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      if (pointerIdRef.current !== event.pointerId) return;
      event.stopPropagation();
      const target = event.target as EventTarget & {
        releasePointerCapture?: (pointerId: number) => void;
      };
      target.releasePointerCapture?.(event.pointerId);
      releasePointer();
    },
    [releasePointer],
  );

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    if (!draggingRef.current && !isMomentumSettled(momentumRef.current)) {
      const next = stepRotationMomentum(
        targetRef.current,
        momentumRef.current,
        delta,
      );
      targetRef.current = next.rotation;
      momentumRef.current = next.momentum;
    }

    group.rotation.x = THREE.MathUtils.damp(
      group.rotation.x,
      targetRef.current.pitch,
      ROTATION_DAMPING,
      delta,
    );
    group.rotation.y = THREE.MathUtils.damp(
      group.rotation.y,
      targetRef.current.yaw,
      ROTATION_DAMPING,
      delta,
    );

    if (
      draggingRef.current ||
      !isMomentumSettled(momentumRef.current) ||
      !isRotationSettled(
        { pitch: group.rotation.x, yaw: group.rotation.y },
        targetRef.current,
      )
    ) {
      invalidate();
    }
  });

  return (
    <>
      <group ref={groupRef}>{children}</group>
      <mesh
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={releasePointer}
        onPointerOver={() => {
          if (!draggingRef.current) document.body.style.cursor = "grab";
        }}
        onPointerOut={() => {
          if (!draggingRef.current) document.body.style.cursor = "";
        }}
        position={[0, 0, -3]}
      >
        <planeGeometry args={[20, 28]} />
        <meshBasicMaterial
          colorWrite={false}
          depthWrite={false}
          opacity={0}
          transparent
        />
      </mesh>
    </>
  );
}
