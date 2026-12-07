import { describe, expect, it } from "vitest";
import { PITCH_LIMIT, YAW_LIMIT } from "./eye-controller";
import { createTilt } from "./eye-tilt";

/** Holds the phone one way, then tilts it for a second. */
function tilt(
  from: [beta: number, gamma: number],
  to: [beta: number, gamma: number],
  screenAngle = 0,
) {
  const read = createTilt();
  read(...from, 0, screenAngle);
  let gaze = { yaw: 0, pitch: 0 };
  for (let i = 0; i < 60; i++) gaze = read(...to, 1 / 60, screenAngle);
  return gaze;
}

describe("createTilt", () => {
  it("looks straight ahead however the phone is held at first", () => {
    for (const [beta, gamma] of [
      [0, 0],
      [45, 10],
      [85, -20],
    ] as const) {
      expect(createTilt()(beta, gamma, 0)).toEqual({ yaw: 0, pitch: 0 });
    }
  });

  it("follows tilts sideways and back and forth", () => {
    expect(tilt([45, 0], [45, 20]).yaw).toBeGreaterThan(0.15);
    expect(tilt([45, 0], [45, -20]).yaw).toBeLessThan(-0.15);
    expect(tilt([45, 0], [60, 0]).pitch).toBeGreaterThan(0.15);
    expect(tilt([45, 0], [30, 0]).pitch).toBeLessThan(-0.15);
  });

  it("stays within the gaze limits", () => {
    const { yaw, pitch } = tilt([0, 0], [80, 80]);
    expect(Math.abs(yaw)).toBeLessThanOrEqual(YAW_LIMIT);
    expect(Math.abs(pitch)).toBeLessThanOrEqual(PITCH_LIMIT);
  });

  it("is smooth", () => {
    const read = createTilt();
    read(45, 0, 0);
    expect(read(45, 30, 1 / 60).yaw).toBeLessThan(0.05);
  });

  it("doesn't jump where the sensor's angles flip, with the phone upright", () => {
    // Nearly the same position, either side of upright.
    const { yaw, pitch } = tilt([89, 5], [91, 5]);
    expect(Math.abs(yaw)).toBeLessThan(0.05);
    expect(Math.abs(pitch)).toBeLessThan(0.05);
  });

  it("takes the screen's rotation into account", () => {
    // Held sideways, the phone's beta is a tilt to the left or right.
    const { yaw, pitch } = tilt([0, -45], [20, -45], 90);
    expect(Math.abs(yaw)).toBeGreaterThan(0.1);
    expect(Math.abs(pitch)).toBeLessThan(0.1);
  });

  it("gets used to a new position", () => {
    const read = createTilt();
    read(45, 0, 0);
    let gaze = { yaw: 0, pitch: 0 };
    for (let i = 0; i < 60 * 40; i++) gaze = read(45, 25, 1 / 60);
    expect(Math.abs(gaze.yaw)).toBeLessThan(0.02);
  });
});
