export interface DragRotation {
  pitch: number;
  yaw: number;
}

export interface DragMomentum {
  pitch: number;
  yaw: number;
}

const ROTATION_SENSITIVITY = 0.01;
const MAX_PITCH = 0.28;
const MAX_YAW_MOMENTUM = 10;
const MAX_PITCH_MOMENTUM = 2;
const MOMENTUM_DAMPING = 6;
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

export function momentumFromDrag(
  deltaX: number,
  deltaY: number,
  deltaSeconds: number,
): DragMomentum {
  if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) {
    return { pitch: 0, yaw: 0 };
  }

  const safeDelta = Math.min(Math.max(deltaSeconds, 1 / 240), 1 / 15);
  return {
    pitch: Math.min(
      MAX_PITCH_MOMENTUM,
      Math.max(
        -MAX_PITCH_MOMENTUM,
        (deltaY * ROTATION_SENSITIVITY) / safeDelta,
      ),
    ),
    yaw: Math.min(
      MAX_YAW_MOMENTUM,
      Math.max(
        -MAX_YAW_MOMENTUM,
        (deltaX * ROTATION_SENSITIVITY) / safeDelta,
      ),
    ),
  };
}

export function stepRotationMomentum(
  rotation: DragRotation,
  momentum: DragMomentum,
  deltaSeconds: number,
): { rotation: DragRotation; momentum: DragMomentum } {
  const safeDelta = Math.min(Math.max(deltaSeconds, 0), 1 / 30);
  const unclampedPitch = rotation.pitch + momentum.pitch * safeDelta;
  const pitch = Math.min(MAX_PITCH, Math.max(-MAX_PITCH, unclampedPitch));
  const hitPitchBoundary = pitch !== unclampedPitch;
  const decay = Math.exp(-MOMENTUM_DAMPING * safeDelta);

  return {
    rotation: {
      pitch,
      yaw: rotation.yaw + momentum.yaw * safeDelta,
    },
    momentum: {
      pitch: hitPitchBoundary ? 0 : momentum.pitch * decay,
      yaw: momentum.yaw * decay,
    },
  };
}

export function isMomentumSettled(momentum: DragMomentum): boolean {
  return (
    Math.abs(momentum.pitch) < SETTLED_EPSILON &&
    Math.abs(momentum.yaw) < SETTLED_EPSILON
  );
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
