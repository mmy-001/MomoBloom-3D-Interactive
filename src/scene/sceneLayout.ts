import type { MomoBloomModel } from "../types";

export const SCENE_DESIGN_SIZE = {
  width: 941,
  height: 1672,
} as const;

export const PHONE_SCREEN_BOUNDS = {
  left: 95,
  top: 31,
  right: 846,
  bottom: 1643,
} as const;

export const MODEL_ANCHORS: Record<
  MomoBloomModel,
  { x: number; y: number; scale: number; z: number }
> = {
  spirit: { x: 475, y: 765, scale: 4.75, z: 0.05 },
  "spirit-base": { x: 482, y: 1092, scale: 5.35, z: 0.22 },
};

const screenCenter = {
  x: (PHONE_SCREEN_BOUNDS.left + PHONE_SCREEN_BOUNDS.right) / 2,
  y: (PHONE_SCREEN_BOUNDS.top + PHONE_SCREEN_BOUNDS.bottom) / 2,
};

export function anchorToWorld(
  model: MomoBloomModel,
): [number, number, number] {
  const anchor = MODEL_ANCHORS[model];
  return [
    (anchor.x - screenCenter.x) / 100,
    (screenCenter.y - anchor.y) / 100,
    anchor.z,
  ];
}

export function computeDesignZoom(width: number, height: number): number {
  const designWidth = PHONE_SCREEN_BOUNDS.right - PHONE_SCREEN_BOUNDS.left;
  const designHeight = PHONE_SCREEN_BOUNDS.bottom - PHONE_SCREEN_BOUNDS.top;

  return 100 * Math.min(width / designWidth, height / designHeight);
}
