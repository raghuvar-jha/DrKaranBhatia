import { beforeEach, describe, expect, it, vi } from "vitest";
import { createRenderLoop } from "./render-loop";

let pending: FrameRequestCallback | null;

/** Runs the scheduled frame, if there is one. */
function frame(now: number) {
  const callback = pending;
  pending = null;
  callback?.(now);
}

beforeEach(() => {
  pending = null;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    pending = callback;
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {
    pending = null;
  });
  return () => vi.unstubAllGlobals();
});

describe("createRenderLoop", () => {
  it("draws nothing until it's active", () => {
    const loop = createRenderLoop({ onFrame: () => true });
    expect(pending).toBeNull();
    loop.invalidate();
    expect(pending).toBeNull();
    loop.setActive(true);
    expect(pending).not.toBeNull();
  });

  it("sleeps when nothing is animating and wakes on invalidate", () => {
    const onFrame = vi.fn(() => false);
    const loop = createRenderLoop({ onFrame });
    loop.setActive(true);
    frame(0);
    expect(onFrame).toHaveBeenCalledTimes(1);
    expect(pending).toBeNull();

    loop.invalidate();
    frame(5000);
    expect(onFrame).toHaveBeenCalledTimes(2);
    expect(pending).toBeNull();
  });

  it("passes the time since the last frame, capped after a stall", () => {
    const onFrame = vi.fn((seconds: number) => seconds > 0);
    const loop = createRenderLoop({ onFrame });
    loop.setActive(true);
    frame(1000);
    frame(1020);
    frame(4000);
    expect(onFrame.mock.calls.map(([seconds]) => seconds)).toEqual([
      1 / 60,
      0.02,
      0.1,
    ]);
  });

  it("doesn't report time spent asleep or paused as a slow frame", () => {
    const onFrameTime = vi.fn();
    let animating = false;
    const loop = createRenderLoop({ onFrame: () => animating, onFrameTime });
    loop.setActive(true);
    frame(0);
    animating = true;
    loop.invalidate();
    frame(9000); // woke up
    loop.setActive(false);
    expect(pending).toBeNull();
    loop.setActive(true);
    frame(20000); // resumed
    frame(20016);
    expect(onFrameTime.mock.calls).toEqual([[16]]);
  });

  it("resumes an animation that was paused midway", () => {
    const loop = createRenderLoop({ onFrame: () => true });
    loop.setActive(true);
    frame(0);
    loop.setActive(false);
    loop.setActive(true);
    expect(pending).not.toBeNull();
  });
});
