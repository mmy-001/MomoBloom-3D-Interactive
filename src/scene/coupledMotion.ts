export interface VerticalMotion {
  position: number;
  velocity: number;
}

export interface VerticalMotionLimits {
  floor: number;
  ceiling: number;
}

const GRAVITY = -9;
const BOUNCE_FACTOR = 0.72;
const REST_THRESHOLD = 0.6;

export function worldDistanceToLocal(
  worldDistance: number,
  outerScale: number,
): number {
  return outerScale > 0 ? worldDistance / outerScale : 0;
}

export function stepVerticalMotion(
  motion: VerticalMotion,
  deltaSeconds: number,
  limits: VerticalMotionLimits,
): VerticalMotion {
  const safeDelta = Math.min(Math.max(deltaSeconds, 0), 1 / 30);
  let velocity = motion.velocity + GRAVITY * safeDelta;
  let position = motion.position + velocity * safeDelta;

  if (position >= limits.ceiling) {
    position = limits.ceiling;
    velocity = 0;
  } else if (position <= limits.floor) {
    const reboundVelocity = Math.abs(velocity) * BOUNCE_FACTOR;
    position = limits.floor;
    velocity = reboundVelocity < REST_THRESHOLD ? 0 : reboundVelocity;
  }

  return { position, velocity };
}
