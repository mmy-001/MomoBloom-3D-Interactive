import type { PerformanceMode } from "./types";

export type ImpactStage = "idle" | "squash" | "stretch" | "recover";

export interface InteractionFrameState {
  held: boolean;
  jumpPosition: number;
  jumpVelocity: number;
  impactStage: ImpactStage;
  now: number;
  effectDeadline: number;
}

export function getDprRange(mode: PerformanceMode): [number, number] {
  if (mode === "quality") return [1, 2];
  if (mode === "smooth") return [0.65, 0.9];
  if (mode === "original") return [0.8, 1.25];
  if (mode === "balanced") return [0.7, 1];
  return [0.8, 1.25];
}

export function needsNextInteractionFrame({
  held,
  jumpPosition,
  jumpVelocity,
  impactStage,
  now,
  effectDeadline,
}: InteractionFrameState): boolean {
  return (
    held ||
    jumpPosition > 0 ||
    Math.abs(jumpVelocity) > 0 ||
    impactStage !== "idle" ||
    now < effectDeadline
  );
}
