import type { MomoBloomModel } from "../types";

const ALL_SCENE_MODELS = ["spirit", "spirit-base"] as const;
const CUP_ONLY_MODELS = ["spirit-base"] as const;

export function getSceneModels(
  showSpirit = true,
): readonly MomoBloomModel[] {
  return showSpirit ? ALL_SCENE_MODELS : CUP_ONLY_MODELS;
}
