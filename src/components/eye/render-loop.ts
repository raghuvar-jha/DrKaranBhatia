type RenderLoopOptions = {
  /** Draws a frame. Return true while there's more to animate. */
  onFrame: (seconds: number) => boolean;
  /** Time between two consecutive frames, for monitoring performance. */
  onFrameTime?: (milliseconds: number) => void;
};

/** Longest step passed to onFrame, so a stall doesn't make the eye jump. */
const MAX_STEP_MS = 100;

/**
 * A requestAnimationFrame loop that sleeps when there's nothing to animate.
 * It starts out inactive with a first frame pending.
 */
export function createRenderLoop({ onFrame, onFrameTime }: RenderLoopOptions) {
  let active = false;
  let dirty = true;
  let request = 0;
  let previous: number | null = null;

  function schedule() {
    if (active && request === 0) request = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    request = 0;
    const elapsed = previous === null ? null : now - previous;
    previous = now;
    if (elapsed !== null) onFrameTime?.(elapsed);
    if (!active) return; // onFrameTime may have stopped the loop

    dirty = false;
    const animating = onFrame(
      Math.min(elapsed ?? 1000 / 60, MAX_STEP_MS) / 1000,
    );
    if (animating) dirty = true;

    if (dirty) schedule();
    else previous = null; // asleep: don't count the gap as a slow frame
  }

  return {
    /** Wakes the loop up to draw at least one more frame. */
    invalidate() {
      dirty = true;
      schedule();
    },
    /** Pauses or resumes, e.g. when scrolled off screen. */
    setActive(value: boolean) {
      if (value === active) return;
      active = value;
      if (active) {
        if (dirty) schedule();
      } else {
        cancelAnimationFrame(request);
        request = 0;
        previous = null;
      }
    },
  };
}
