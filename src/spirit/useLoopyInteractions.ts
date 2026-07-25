import { useCallback, useRef } from "react";
import * as THREE from "three";
import type { JellyMaterialHandle } from "./JellyMaterial";
import { stepSpring, type SpringState } from "./springDamper";

export function usePressDeform() {
  const pressedHandleRef = useRef<JellyMaterialHandle | null>(null);
  const pressRef = useRef<SpringState>({ value: 0, velocity: 0 });
  const pressTargetRef = useRef(0);

  const beginPress = useCallback(
    (handle: JellyMaterialHandle, localPoint: THREE.Vector3) => {
      if (
        pressedHandleRef.current &&
        pressedHandleRef.current !== handle
      ) {
        pressedHandleRef.current.uniforms.uPressStrength.value = 0;
      }
      pressedHandleRef.current = handle;
      handle.uniforms.uPressPoint.value.copy(localPoint);
      pressTargetRef.current = 1;
    },
    [],
  );

  const endPress = useCallback(() => {
    pressTargetRef.current = 0;
  }, []);

  const stepPress = useCallback((delta: number) => {
    pressRef.current = stepSpring(
      pressRef.current,
      pressTargetRef.current,
      Math.min(delta, 1 / 30),
    );

    if (pressedHandleRef.current) {
      pressedHandleRef.current.uniforms.uPressStrength.value = Math.max(
        0,
        pressRef.current.value,
      );
    }
  }, []);

  return { beginPress, endPress, stepPress };
}

export function useLongPressHeat() {
  const heldRef = useRef(false);
  const heatRef = useRef(0);

  const beginHeat = useCallback(() => {
    heldRef.current = true;
  }, []);

  const endHeat = useCallback(() => {
    heldRef.current = false;
  }, []);

  const stepHeat = useCallback((delta: number) => {
    const target = heldRef.current ? 1 : 0;
    const lambda = heldRef.current ? 1.6 : 0.55;
    heatRef.current = THREE.MathUtils.damp(
      heatRef.current,
      target,
      lambda,
      delta,
    );
    return heatRef.current;
  }, []);

  return { beginHeat, endHeat, stepHeat, heatRef };
}

export function useEarShiver() {
  const wobbleRef = useRef<SpringState>({ value: 0, velocity: 0 });
  const wobbleTargetRef = useRef(0);

  const triggerShiver = useCallback(() => {
    wobbleRef.current.value = 1;
    wobbleRef.current.velocity = 0;
    wobbleTargetRef.current = 0;
  }, []);

  const stepShiver = useCallback((delta: number) => {
    wobbleRef.current = stepSpring(
      wobbleRef.current,
      wobbleTargetRef.current,
      Math.min(delta, 1 / 30),
    );
    return Math.max(0, wobbleRef.current.value);
  }, []);

  return { triggerShiver, stepShiver };
}

