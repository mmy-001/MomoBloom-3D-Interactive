// @vitest-environment jsdom

import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

(
  globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const captures = vi.hoisted(() => ({
  spiritProps: [] as Array<{
    modelUrl: string;
    onReady?: () => void;
    onError?: (error: Error) => void;
  }>,
}));

vi.mock("@react-three/fiber", async () => {
  const THREE = await import("three");
  return {
    Canvas: ({ children }: { children: React.ReactNode }) => children,
    useFrame: () => undefined,
    useThree: () => ({
      camera: new THREE.OrthographicCamera(),
      size: { width: 941, height: 1672 },
    }),
  };
});

vi.mock("@react-three/drei", () => ({
  ContactShadows: () => null,
}));

vi.mock("../src/scene/SceneRotationRig", () => ({
  SceneRotationRig: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock("../src/spirit/SpiritGLTF", () => ({
  JellyEnvironment: () => null,
  SpiritGLTF: (props: {
    modelUrl: string;
    onReady?: () => void;
    onError?: (error: Error) => void;
  }) => {
    captures.spiritProps.push(props);
    return null;
  },
}));

import { MomoBloomScene } from "../src/scene/MomoBloomScene";

afterEach(() => {
  document.body.replaceChildren();
  captures.spiritProps.length = 0;
});

describe("MomoBloomScene model callbacks", () => {
  it("keeps model loader callbacks stable after a model reports ready", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(<MomoBloomScene sound={false} vibration={false} />);
    });

    const initialSpirit = captures.spiritProps[0];
    expect(initialSpirit).toBeDefined();

    await act(async () => {
      initialSpirit?.onReady?.();
    });

    const latestSpirit = captures.spiritProps
      .filter((props) => props.modelUrl === initialSpirit?.modelUrl)
      .at(-1);
    expect(latestSpirit?.onReady).toBe(initialSpirit?.onReady);
    expect(latestSpirit?.onError).toBe(initialSpirit?.onError);

    await act(async () => {
      root.unmount();
    });
    consoleError.mockRestore();
  });
});
