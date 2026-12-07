export type QualityAction = "reduce" | "give-up";

const SLOW_FRAME_MS = 28;
const WINDOW_MS = 2000;
/** Shader compilation and page load make the first frames slow everywhere. */
const WARM_UP_FRAMES = 10;
/** Stops one long hiccup from filling most of a window. */
const MAX_FRAME_MS = 250;

/**
 * Watches frame times. When they average over 28ms for 2s it asks to reduce the
 * quality, and if the next 2s are no better, to give up on 3D.
 */
export function createQualityMonitor() {
  let warmUp = WARM_UP_FRAMES;
  let frames = 0;
  let total = 0;
  let reduced = false;

  return function sample(milliseconds: number): QualityAction | null {
    if (warmUp > 0) {
      warmUp--;
      return null;
    }

    frames++;
    total += Math.min(milliseconds, MAX_FRAME_MS);
    if (total < WINDOW_MS) return null;

    const average = total / frames;
    frames = 0;
    total = 0;
    if (average <= SLOW_FRAME_MS) return null;
    if (reduced) return "give-up";

    reduced = true;
    warmUp = WARM_UP_FRAMES;
    return "reduce";
  };
}
