import type { MomoBloomModel } from "../types";

export function getSceneModels(
  showSpirit = true,
): readonly MomoBloomModel[] {
  return showSpirit ? ["spirit", "spirit-base"] : ["spirit-base"];
}
