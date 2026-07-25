import type { MomoBloomModel } from "./types";

function packageAsset(relativePath: string): string {
  return new URL(relativePath, import.meta.url).href;
}

export const MODEL_ASSETS: Record<MomoBloomModel, string> = {
  spirit: packageAsset("../assets/models/runtime/spirit.optimized.glb"),
  "spirit-base": packageAsset(
    "../assets/models/runtime/spirit-base.optimized.glb",
  ),
};

export const QUALITY_MODEL_ASSETS: Record<MomoBloomModel, string> = {
  spirit: packageAsset("../assets/models/quality/spirit.quality.glb"),
  "spirit-base": packageAsset(
    "../assets/models/quality/spirit-base.quality.glb",
  ),
};

export const SMOOTH_MODEL_ASSETS: Record<MomoBloomModel, string> = {
  spirit: packageAsset("../assets/models/smooth/spirit.smooth.glb"),
  "spirit-base": packageAsset(
    "../assets/models/smooth/spirit-base.smooth.glb",
  ),
};

export const ORIGINAL_MODEL_ASSETS: Record<MomoBloomModel, string> = {
  spirit: packageAsset("../assets/models/original/spirit.glb"),
  "spirit-base": packageAsset(
    "../assets/models/original/spirit-base.glb",
  ),
};

export const BACKGROUND_ASSET = packageAsset(
  "../assets/backgrounds/blue-room-phone.png",
);

export function resolveModelAsset(
  model: MomoBloomModel,
  profile: "balanced" | "quality" | "smooth" | "original" = "balanced",
): string {
  if (profile === "quality") return QUALITY_MODEL_ASSETS[model];
  if (profile === "smooth") return SMOOTH_MODEL_ASSETS[model];
  if (profile === "original") return ORIGINAL_MODEL_ASSETS[model];
  return MODEL_ASSETS[model];
}

export function resolveBackgroundAsset(_baseUrl = import.meta.url): string {
  return BACKGROUND_ASSET;
}
