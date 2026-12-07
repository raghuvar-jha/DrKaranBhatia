"use client";

import { useSyncExternalStore } from "react";
import { decideEyeCapability, type EyeCapability } from "./eye-capability";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

type NavigatorHints = Navigator & {
  connection?: { saveData?: boolean };
  deviceMemory?: number;
};

/** Whether to show the 3D eye. Always "static" on the server and while hydrating. */
export function useEyeCapability(): EyeCapability {
  return useSyncExternalStore(subscribe, getCapability, () => "static");
}

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getCapability() {
  const { connection, deviceMemory } = navigator as NavigatorHints;
  return decideEyeCapability({
    webgl: hasWebGL(),
    reducedMotion: window.matchMedia(REDUCED_MOTION).matches,
    saveData: connection?.saveData ?? false,
    deviceMemory,
  });
}

let webgl: boolean | undefined;

function hasWebGL() {
  if (webgl === undefined) {
    // three.js needs WebGL 2.
    const context = document.createElement("canvas").getContext("webgl2");
    webgl = context !== null;
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return webgl;
}
