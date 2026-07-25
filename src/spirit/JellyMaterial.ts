import * as THREE from "three";

export interface JellyUniforms {
  uTime: { value: number };
  uPressPoint: { value: THREE.Vector3 };
  uPressStrength: { value: number };
  uWobble: { value: number };
  uHeat: { value: number };
}

export interface JellyMaterialHandle {
  material: THREE.MeshPhysicalMaterial;
  uniforms: JellyUniforms;
}

const WARM_COLOR = new THREE.Color("#ffab6b");

function readTexture(
  source: THREE.Material,
  key: string,
): THREE.Texture | null {
  const value = (source as unknown as Record<string, unknown>)[key];
  return value instanceof THREE.Texture ? value : null;
}

function readNumber(
  source: THREE.Material,
  key: string,
  fallback: number,
): number {
  const value = (source as unknown as Record<string, unknown>)[key];
  return typeof value === "number" ? value : fallback;
}

function readBoolean(
  source: THREE.Material,
  key: string,
  fallback: boolean,
): boolean {
  const value = (source as unknown as Record<string, unknown>)[key];
  return typeof value === "boolean" ? value : fallback;
}

function readColor(
  source: THREE.Material,
  key: string,
  fallback: THREE.Color,
): THREE.Color {
  const value = (source as unknown as Record<string, unknown>)[key];
  return value instanceof THREE.Color ? value.clone() : fallback.clone();
}

function readVector2(
  source: THREE.Material,
  key: string,
  fallback: THREE.Vector2,
): THREE.Vector2 {
  const value = (source as unknown as Record<string, unknown>)[key];
  return value instanceof THREE.Vector2 ? value.clone() : fallback.clone();
}

/**
 * Builds a physical jelly material while preserving the source GLB material's
 * visible authoring data (base color, maps, normal settings, AO, emissive,
 * alpha, side and depth behavior). The GLB geometry is never modified.
 */
export function createJellyMaterial(
  source: THREE.Material,
): JellyMaterialHandle {
  const uniforms: JellyUniforms = {
    uTime: { value: 0 },
    uPressPoint: { value: new THREE.Vector3(10_000, 10_000, 10_000) },
    uPressStrength: { value: 0 },
    uWobble: { value: 0 },
    uHeat: { value: 0 },
  };

  const material = new THREE.MeshPhysicalMaterial({
    name: `${source.name || "material"}-jelly`,
    color: readColor(source, "color", new THREE.Color("#ffffff")),
    map: readTexture(source, "map"),
    normalMap: readTexture(source, "normalMap"),
    normalScale: readVector2(source, "normalScale", new THREE.Vector2(1, 1)),
    roughnessMap: readTexture(source, "roughnessMap"),
    metalnessMap: readTexture(source, "metalnessMap"),
    aoMap: readTexture(source, "aoMap"),
    aoMapIntensity: readNumber(source, "aoMapIntensity", 1),
    emissive: readColor(source, "emissive", new THREE.Color("#000000")),
    emissiveMap: readTexture(source, "emissiveMap"),
    emissiveIntensity: readNumber(source, "emissiveIntensity", 1),
    alphaMap: readTexture(source, "alphaMap"),
    lightMap: readTexture(source, "lightMap"),
    lightMapIntensity: readNumber(source, "lightMapIntensity", 1),
    bumpMap: readTexture(source, "bumpMap"),
    bumpScale: readNumber(source, "bumpScale", 1),
    displacementMap: readTexture(source, "displacementMap"),
    displacementScale: readNumber(source, "displacementScale", 1),
    displacementBias: readNumber(source, "displacementBias", 0),
    opacity: readNumber(source, "opacity", 1),
    alphaTest: readNumber(source, "alphaTest", 0),
    side: source.side,
    depthTest: source.depthTest,
    depthWrite: source.depthWrite,
    colorWrite: source.colorWrite,
    vertexColors: readBoolean(source, "vertexColors", false),
    blending: source.blending,
    blendSrc: source.blendSrc,
    blendDst: source.blendDst,
    blendEquation: source.blendEquation,
    premultipliedAlpha: source.premultipliedAlpha,

    transmission: 0.6,
    ior: 1.4,
    thickness: 1.2,
    roughness: 0.12,
    metalness: 0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
    transparent: true,
    envMapIntensity: 1.25,
  });

  material.userData.jellyUniforms = uniforms;
  material.customProgramCacheKey = () => "momobloom-jelly-v1";

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uPressPoint = uniforms.uPressPoint;
    shader.uniforms.uPressStrength = uniforms.uPressStrength;
    shader.uniforms.uWobble = uniforms.uWobble;
    shader.uniforms.uHeat = uniforms.uHeat;

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uTime;
uniform vec3 uPressPoint;
uniform float uPressStrength;
uniform float uWobble;
varying vec3 vJellyObjectPosition;`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>

// 1. Breathing: a small whole-surface normal displacement.
transformed += objectNormal * sin(uTime * 1.2) * 0.012;

// 2. Local press: Gaussian falloff around the pointer intersection.
float jellyPressDistance = distance(position, uPressPoint);
float jellyPressFalloff = exp(
  -jellyPressDistance * jellyPressDistance * 4.0
);
transformed -= objectNormal * jellyPressFalloff * uPressStrength * 0.42;

// 3. Whole-body Q wobble: independent 22 / 18 / 20 frequencies.
vec3 jellyWobbleOffset = vec3(
  sin(uTime * 22.0),
  sin(uTime * 18.0),
  sin(uTime * 20.0)
) * uWobble * 0.05;
transformed += jellyWobbleOffset;

vJellyObjectPosition = transformed;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uTime;
uniform float uHeat;
varying vec3 vJellyObjectPosition;

float jellyHash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

vec3 jellyHash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

float jellyBubbleDensity(vec3 sourcePoint) {
  float density = 0.0;

  // Five 3D hash-noise sphere-density layers drift upward over time.
  for (int layer = 0; layer < 5; layer++) {
    float fi = float(layer);
    vec3 p = sourcePoint * (2.2 + fi * 0.23);
    p.y -= uTime * (0.28 + fi * 0.035);
    p += vec3(fi * 7.13, fi * 3.71, fi * 5.93);

    vec3 cell = floor(p);
    vec3 localPoint = fract(p) - 0.5;
    vec3 sphereCenter = (jellyHash33(cell + fi * 13.7) - 0.5) * 0.55;
    float radius = 0.075 + jellyHash31(cell + fi * 9.1) * 0.055;
    float sphere = 1.0 - smoothstep(
      radius,
      radius + 0.035,
      length(localPoint - sphereCenter)
    );
    density += sphere;
  }

  return clamp(density, 0.0, 1.0);
}`,
      )
      .replace(
        "#include <opaque_fragment>",
        `float jellyBubbles = jellyBubbleDensity(vJellyObjectPosition);
vec3 jellyWarmColor = vec3(${WARM_COLOR.r.toFixed(6)}, ${WARM_COLOR.g.toFixed(6)}, ${WARM_COLOR.b.toFixed(6)});

// Rising micro-bubbles brighten the interior and add local opacity.
outgoingLight += vec3(jellyBubbles * 0.28);
diffuseColor.a = clamp(diffuseColor.a + jellyBubbles * 0.18, 0.0, 1.0);

// Body heat: original-lit color to #ffab6b.
outgoingLight = mix(outgoingLight, outgoingLight * jellyWarmColor, uHeat);

// Fresnel rim light, power 2.5, strengthened by heat.
float jellyFresnel = pow(
  1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0),
  2.5
);
vec3 jellyRimColor = mix(vec3(1.0), jellyWarmColor, uHeat);
outgoingLight += jellyRimColor * jellyFresnel * (0.10 + uHeat * 0.22);

// Heat emission, fixed at uHeat * 0.25.
outgoingLight += jellyWarmColor * uHeat * 0.25;

#include <opaque_fragment>`,
      );
  };

  material.needsUpdate = true;
  return { material, uniforms };
}

