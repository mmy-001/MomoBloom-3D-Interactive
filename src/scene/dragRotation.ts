export interface DragRotation {
  pitch: number;
  yaw: number;
}

const ROTATION_SENSITIVITY = 0.006;
const MAX_PITCH = 0.28;
const SETTLED_EPSILON = 0.0005;

export function applyDragRotation(
  rotation: DragRotation,
  deltaX: number,
  deltaY: number,
): DragRotation {
  return {
    pitch: Math.min(
      MAX_PITCH,
      Math.max(-MAX_PITCH, rotation.pitch + deltaY * ROTATION_SENSITIVITY),
    ),
    yaw: rotation.yaw + deltaX * ROTATION_SENSITIVITY,
  };
}

export function isRotationSettled(
  current: DragRotation,
  target: DragRotation,
): boolean {
  return (
    Math.abs(current.pitch - target.pitch) < SETTLED_EPSILON &&
    Math.abs(current.yaw - target.yaw) < SETTLED_EPSILON
  );
}
