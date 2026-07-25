export interface SpringState {
  value: number;
  velocity: number;
}

export interface SpringParameters {
  stiffness: number;
  damping: number;
  mass: number;
}

export const JELLY_SPRING: SpringParameters = {
  stiffness: 180,
  damping: 12,
  mass: 1,
};

export function stepSpring(
  state: SpringState,
  target: number,
  delta: number,
  parameters: SpringParameters = JELLY_SPRING,
): SpringState {
  const safeDelta = Math.min(Math.max(delta, 0), 1 / 30);
  const displacement = state.value - target;
  const springForce = -parameters.stiffness * displacement;
  const dampingForce = -parameters.damping * state.velocity;
  const acceleration = (springForce + dampingForce) / parameters.mass;
  const velocity = state.velocity + acceleration * safeDelta;
  const value = state.value + velocity * safeDelta;

  return { value, velocity };
}
