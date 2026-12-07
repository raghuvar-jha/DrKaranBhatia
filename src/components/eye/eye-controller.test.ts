import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  BLINK_SECONDS,
  blinkAt,
  clampGaze,
  createEyeController,
  gazeForTouch,
  GLANCE_LIMIT,
  IDLE_AFTER,
  PITCH_LIMIT,
  pupilForDistance,
  TOUCH_HOLD,
  TREMOR,
  tremorAt,
  YAW_LIMIT,
  type EyeController,
} from "./eye-controller";
import { seededRandom } from "./random";
import { createRenderLoop } from "./render-loop";

const initial = { yaw: 0, pitch: 0, pupil: 1, lid: 0 };

const create = (seed = 1) =>
  createEyeController({ initial, random: seededRandom(seed) });

/** Runs the controller at a frame rate and returns the last pose. */
function run(controller: EyeController, seconds: number, fps = 60) {
  let pose = controller.update(0);
  for (let i = 0; i < Math.round(seconds * fps); i++) {
    pose = controller.update(1 / fps);
  }
  return pose;
}

/** Within the tremor of a gaze. */
function expectGaze(
  pose: { yaw: number; pitch: number },
  yaw: number,
  pitch: number,
) {
  expect(Math.abs(pose.yaw - yaw)).toBeLessThan(TREMOR + 0.005);
  expect(Math.abs(pose.pitch - pitch)).toBeLessThan(TREMOR + 0.005);
}

describe("clamping", () => {
  it("limits yaw and pitch", () => {
    expect(clampGaze({ yaw: 9, pitch: -9 })).toEqual({
      yaw: YAW_LIMIT,
      pitch: -PITCH_LIMIT,
    });
    expect(clampGaze({ yaw: 0.1, pitch: 0.2 })).toEqual({
      yaw: 0.1,
      pitch: 0.2,
    });
  });

  it.each<[string, (controller: EyeController) => void]>([
    ["pointer", (c) => c.point({ yaw: 9, pitch: 9 }, 1)],
    ["touch", (c) => c.touch({ yaw: 9, pitch: 9 })],
    ["tilt", (c) => c.setTilt({ yaw: 9, pitch: 9 })],
  ])("never turns past the limits, tremor included: %s", (_, act) => {
    const controller = create();
    act(controller);
    for (let i = 0; i < 170; i++) {
      const pose = controller.update(1 / 60);
      expect(pose.yaw).toBeLessThanOrEqual(YAW_LIMIT);
      expect(pose.pitch).toBeLessThanOrEqual(PITCH_LIMIT);
    }
    expectGaze(controller.update(0), YAW_LIMIT, PITCH_LIMIT);
  });
});

describe("easing", () => {
  it("follows gradually", () => {
    const controller = create();
    controller.point({ yaw: 0.5, pitch: 0 }, 3);
    const early = run(controller, 0.1).yaw;
    const later = run(controller, 0.3).yaw;
    expect(early).toBeGreaterThan(0.1);
    expect(early).toBeLessThan(0.3);
    expect(later).toBeGreaterThan(early);
    expectGaze(run(controller, 1), 0.5, 0);
  });

  it("is the same at 30 and 120 fps", () => {
    const at = (fps: number) => {
      const controller = create();
      controller.point({ yaw: 0.5, pitch: -0.3 }, 3);
      return run(controller, 0.4, fps);
    };
    expect(at(30).yaw).toBeCloseTo(at(120).yaw, 5);
    expect(at(30).pitch).toBeCloseTo(at(120).pitch, 5);
    expect(at(30).pupil).toBeCloseTo(at(120).pupil, 5);
  });

  it("starts exactly at the initial pose, to match the poster", () => {
    const start = { yaw: 0.32, pitch: -0.03, pupil: 1, lid: 0 };
    expect(createEyeController({ initial: start }).update(0)).toEqual(start);
  });
});

describe("priority", () => {
  const gaze = { yaw: 0.3, pitch: 0.1 };

  it("is pointer, then tilt, then idle", () => {
    const controller = create();
    expect(controller.source).toBe("idle");
    controller.setTilt(gaze);
    expect(controller.source).toBe("tilt");
    controller.point(gaze, 1);
    expect(controller.source).toBe("pointer");
    controller.release();
    expect(controller.source).toBe("tilt");
    controller.setTilt(null);
    expect(controller.source).toBe("idle");
  });

  it("drops a still mouse after 3s, but not a resting finger", () => {
    const mouse = create();
    mouse.point(gaze, 1);
    run(mouse, IDLE_AFTER - 0.1);
    expect(mouse.source).toBe("pointer");
    run(mouse, 0.2);
    expect(mouse.source).toBe("idle");

    const finger = create();
    finger.touch(gaze);
    run(finger, 10);
    expect(finger.source).toBe("pointer");
  });

  it("catches up with a finger within 0.2s", () => {
    const controller = create();
    controller.touch({ yaw: 0.5, pitch: -0.3 });
    const pose = run(controller, 0.2);
    expect(pose.yaw).toBeGreaterThan(0.45);
    expect(pose.pitch).toBeLessThan(-0.26);
  });

  it("looks where a tap was, then eases back to the centre", () => {
    const controller = create();
    controller.touch({ yaw: 0.5, pitch: 0.3 });
    run(controller, 0.05);
    controller.lift();
    expectGaze(run(controller, TOUCH_HOLD - 0.1), 0.5, 0.3);
    expect(run(controller, 0.15).yaw).toBeGreaterThan(0.3); // not a jump
    expectGaze(run(controller, 1.5), 0, 0);
  });

  it("keeps following when the finger comes back", () => {
    const controller = create();
    controller.touch(gaze);
    controller.lift();
    run(controller, 0.1);
    controller.touch({ yaw: -0.4, pitch: 0.2 });
    expectGaze(run(controller, TOUCH_HOLD * 2), -0.4, 0.2);
  });
});

describe("gazeForTouch", () => {
  it("looks toward the finger in every direction, within the limits", () => {
    for (const [x, y] of [
      [0.3, 0.2],
      [-0.5, 1],
      [4, -3],
      [-2, -0.1],
    ]) {
      const { yaw, pitch } = gazeForTouch(x, y);
      expect(Math.sign(yaw)).toBe(Math.sign(x));
      expect(Math.sign(pitch)).toBe(Math.sign(y));
      expect(Math.abs(yaw)).toBeLessThanOrEqual(YAW_LIMIT);
      expect(Math.abs(pitch)).toBeLessThanOrEqual(PITCH_LIMIT);
      // Far away too: not stuck in a corner.
      expect(yaw / YAW_LIMIT / (pitch / PITCH_LIMIT)).toBeCloseTo(x / y);
    }
  });

  it("looks straight ahead at the centre", () => {
    expect(gazeForTouch(0, 0)).toEqual({ yaw: 0, pitch: 0 });
  });
});

describe("idle glances", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) =>
      setTimeout(() => callback(performance.now()), 1000 / 60),
    );
    vi.stubGlobal("cancelAnimationFrame", clearTimeout);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  /** Drives a controller with the real render loop, on a fake clock. */
  function start(seed = 1) {
    const controller = create(seed);
    const poses: { at: number; yaw: number; pitch: number }[] = [];
    const began = performance.now();
    const loop = createRenderLoop({
      onFrame(seconds) {
        const { yaw, pitch } = controller.update(seconds);
        poses.push({ at: (performance.now() - began) / 1000, yaw, pitch });
        return true;
      },
    });
    loop.setActive(true);

    /** Times at which the eye began to flick somewhere else. */
    function glances() {
      const starts: number[] = [];
      poses.forEach((pose, i) => {
        const before = poses[i - 1];
        if (!before) return;
        const speed = Math.hypot(
          pose.yaw - before.yaw,
          pose.pitch - before.pitch,
        );
        const last = starts.at(-1);
        // Far faster than the tremor; one flick spans several frames.
        if (speed > 0.012 && (last === undefined || pose.at - last > 0.5)) {
          starts.push(pose.at);
        }
      });
      return starts;
    }

    return { controller, poses, loop, glances };
  }

  it("waits 3s", () => {
    const { poses, glances } = start();
    vi.advanceTimersByTime(2900);
    expect(glances()).toEqual([]);
    expect(poses.every(({ yaw }) => Math.abs(yaw) <= TREMOR)).toBe(true);
    vi.advanceTimersByTime(5000);
    expect(glances().length).toBeGreaterThan(0);
    expect(glances()[0]).toBeGreaterThanOrEqual(2.9);
  });

  it("holds for 1.5 to 4s between glances", () => {
    const { glances } = start();
    vi.advanceTimersByTime(120_000);
    const times = glances();
    const gaps = times.slice(1).map((time, i) => time - times[i]!);
    expect(gaps.length).toBeGreaterThan(15);
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(1.4);
    // A glance to where the eye already is doesn't show, and doubles the gap.
    const sorted = [...gaps].sort((a, b) => a - b);
    expect(sorted[Math.floor(sorted.length / 2)]).toBeLessThan(4.1);
  });

  it("flicks within about 120ms", () => {
    const { poses, glances } = start();
    vi.advanceTimersByTime(8000);
    const began = glances()[0]!;
    const near = (seconds: number) =>
      poses.find(({ at }) => at >= began + seconds)!;
    const settled = near(1);
    const flicked = near(0.15);
    expect(Math.abs(flicked.yaw - settled.yaw)).toBeLessThan(TREMOR * 2 + 0.02);
    expect(Math.abs(flicked.pitch - settled.pitch)).toBeLessThan(
      TREMOR * 2 + 0.02,
    );
  });

  it("stays close to the centre", () => {
    const { poses } = start(3);
    vi.advanceTimersByTime(120_000);
    const reach = (key: "yaw" | "pitch") =>
      Math.max(...poses.map((pose) => Math.abs(pose[key])));
    expect(reach("yaw")).toBeLessThanOrEqual(GLANCE_LIMIT.yaw + TREMOR);
    expect(reach("pitch")).toBeLessThanOrEqual(GLANCE_LIMIT.pitch + TREMOR);
  });

  it("stops on input and waits another 3s", () => {
    const { controller, glances } = start();
    vi.advanceTimersByTime(10_000);
    controller.release();
    vi.advanceTimersByTime(800); // back at the centre
    const before = glances().length;
    vi.advanceTimersByTime(2100);
    expect(glances().length).toBe(before);
    vi.advanceTimersByTime(8000);
    expect(glances().length).toBeGreaterThan(before);
  });

  it("doesn't glance while the loop is paused", () => {
    const { loop, poses } = start();
    vi.advanceTimersByTime(1000);
    loop.setActive(false);
    const count = poses.length;
    vi.advanceTimersByTime(60_000);
    expect(poses.length).toBe(count);
    loop.setActive(true);
    vi.advanceTimersByTime(1000);
    expect(Math.abs(poses.at(-1)!.yaw)).toBeLessThanOrEqual(TREMOR);
  });
});

describe("tremor", () => {
  it("keeps moving, within its limit", () => {
    const samples = Array.from({ length: 2000 }, (_, i) => tremorAt(i / 60));
    const reach = Math.max(
      ...samples.flatMap(({ yaw, pitch }) => [Math.abs(yaw), Math.abs(pitch)]),
    );
    expect(reach).toBeLessThanOrEqual(TREMOR);
    expect(reach).toBeGreaterThan(TREMOR / 2);
  });
});

describe("pupil", () => {
  it("is small near the pointer and wide far from it", () => {
    expect(pupilForDistance(0)).toBe(0.8);
    expect(pupilForDistance(1)).toBe(0.8);
    expect(pupilForDistance(3)).toBeCloseTo(0.975);
    expect(pupilForDistance(50)).toBe(1.15);
  });

  it("reacts to the mouse, then rests", () => {
    const controller = create();
    controller.point({ yaw: 0, pitch: 0 }, 0);
    expect(run(controller, 1).pupil).toBeCloseTo(0.8, 2);
    controller.point({ yaw: 0.5, pitch: 0 }, 10);
    expect(run(controller, 1).pupil).toBeCloseTo(1.15, 2);
    expect(run(controller, IDLE_AFTER + 1).pupil).toBeCloseTo(1, 2);
  });

  it("shrinks briefly on a tap", () => {
    const controller = create();
    controller.touch({ yaw: 0, pitch: 0 });
    controller.tap();
    expect(run(controller, 0.3).pupil).toBeLessThan(0.85);
    expect(run(controller, 1.2).pupil).toBeCloseTo(1, 2);
  });
});

describe("blinking", () => {
  /** Times at which the lids started to close. */
  function blinks(controller: EyeController, seconds: number) {
    const starts: number[] = [];
    let before = 0;
    for (let i = 0; i < seconds * 60; i++) {
      const { lid } = controller.update(1 / 60);
      if (lid > 0 && before === 0) starts.push(i / 60);
      before = lid;
    }
    return starts;
  }

  it("closes and opens in about 150ms", () => {
    expect(BLINK_SECONDS).toBeCloseTo(0.15);
    expect(blinkAt(0)).toBe(0);
    expect(blinkAt(0.03)).toBeGreaterThan(0.2);
    expect(blinkAt(0.07)).toBe(1);
    expect(blinkAt(0.12)).toBeLessThan(0.8);
    expect(blinkAt(BLINK_SECONDS)).toBe(0);
    expect(blinkAt(-1)).toBe(0);
  });

  it("blinks every 4 to 7s, sometimes twice", () => {
    const starts = blinks(create(), 3000);
    const gaps = starts.slice(1).map((start, i) => start - starts[i]!);
    const doubles = gaps.filter((gap) => gap < 1);
    const singles = gaps.filter((gap) => gap >= 1);

    expect(starts[0]).toBeGreaterThanOrEqual(3.9);
    expect(Math.min(...singles)).toBeGreaterThan(3.6); // after a second blink
    expect(Math.max(...singles)).toBeLessThan(7.1);
    const share = doubles.length / singles.length;
    expect(share).toBeGreaterThan(0.08);
    expect(share).toBeLessThan(0.22);
  });
});

describe("animation offsets", () => {
  it("are added to the gaze, without easing", () => {
    const controller = create();
    controller.setIntroYaw(-0.5);
    controller.setScrollPitch(0.35);
    expectGaze(controller.update(1 / 60), -0.5, 0.35);
    controller.setIntroYaw(0);
    controller.setScrollPitch(0);
    expectGaze(controller.update(1 / 60), 0, 0);
  });

  it("don't stop the eye from following the pointer", () => {
    const controller = create();
    controller.setScrollPitch(0.2);
    controller.point({ yaw: 0.3, pitch: -0.1 }, 3);
    expectGaze(run(controller, 1.5), 0.3, 0.1);
    expect(controller.source).toBe("pointer");
  });

  it("stay within the limits", () => {
    const controller = create();
    controller.setIntroYaw(-0.9);
    controller.setScrollPitch(0.9);
    const { yaw, pitch } = controller.update(0);
    expect(yaw).toBe(-YAW_LIMIT);
    expect(pitch).toBe(PITCH_LIMIT);
  });
});
