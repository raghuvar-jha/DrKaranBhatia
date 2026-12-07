import type { Gaze } from "./eye-controller";
import { createTilt } from "./eye-tilt";

type WithPermission = {
  /** iOS only. Must be called from a tap. */
  requestPermission?: () => Promise<"granted" | "denied">;
};

/**
 * Whether this is a touch device that may have a motion sensor. Browsers hide it
 * on plain http pages.
 */
export function hasDeviceMotion() {
  return (
    window.matchMedia("(pointer: coarse)").matches &&
    window.isSecureContext &&
    "DeviceOrientationEvent" in window
  );
}

/** Asks for permission where that's needed. Only call it from a tap. */
export async function requestDeviceMotion() {
  try {
    const { requestPermission } = DeviceOrientationEvent as WithPermission;
    // Called on the class: iOS rejects a detached function.
    if (!requestPermission) return true;
    const answer = await requestPermission.call(DeviceOrientationEvent);
    return answer === "granted";
  } catch {
    return false;
  }
}

/** Reports the gaze for the device's tilt. Returns a function that stops. */
export function watchDeviceMotion(onGaze: (gaze: Gaze) => void) {
  const read = createTilt();
  let previous: number | null = null;

  function onOrientation({ beta, gamma, timeStamp }: DeviceOrientationEvent) {
    if (beta === null || gamma === null) return; // no sensor
    const seconds = previous === null ? 0 : (timeStamp - previous) / 1000;
    previous = timeStamp;
    onGaze(read(beta, gamma, seconds, screen.orientation?.angle));
  }

  window.addEventListener("deviceorientation", onOrientation);
  return () => window.removeEventListener("deviceorientation", onOrientation);
}
