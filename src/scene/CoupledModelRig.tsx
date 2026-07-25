import { useFrame, useThree } from "@react-three/fiber";
import {
  forwardRef,
  type PropsWithChildren,
  useImperativeHandle,
  useRef,
} from "react";
import * as THREE from "three";

import {
  stepVerticalMotion,
  type VerticalMotion,
} from "./coupledMotion";

const CARRIER_FLOOR = 0;
const CARRIER_CEILING = 0.5;
const CARRIER_JUMP_VELOCITY = 3;

export interface CoupledModelRigHandle {
  jump(): void;
}

export const CoupledModelRig = forwardRef<
  CoupledModelRigHandle,
  PropsWithChildren
>(function CoupledModelRig({ children }, ref) {
  const groupRef = useRef<THREE.Group | null>(null);
  const motionRef = useRef<VerticalMotion>({
    position: CARRIER_FLOOR,
    velocity: 0,
  });
  const invalidate = useThree((state) => state.invalidate);

  useImperativeHandle(
    ref,
    () => ({
      jump() {
        motionRef.current.velocity = CARRIER_JUMP_VELOCITY;
        invalidate();
      },
    }),
    [invalidate],
  );

  useFrame((_, delta) => {
    const group = groupRef.current;
    const motion = motionRef.current;
    if (
      !group ||
      (motion.position === CARRIER_FLOOR && motion.velocity === 0)
    ) {
      return;
    }

    const next = stepVerticalMotion(motion, delta, {
      floor: CARRIER_FLOOR,
      ceiling: CARRIER_CEILING,
    });
    motionRef.current = next;
    group.position.y = next.position;

    if (next.position !== CARRIER_FLOOR || next.velocity !== 0) {
      invalidate();
    }
  });

  return <group ref={groupRef}>{children}</group>;
});
