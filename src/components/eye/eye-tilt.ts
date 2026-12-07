import { clampGaze, type Gaze } from "./eye-controller";

/** Radians of gaze per radian of tilt. */
const GAIN = 0.9;
/** Seconds to mostly catch up with the phone, which is a jittery sensor. */
const SMOOTHING = 0.15;
/** Seconds to take a new way of holding the phone for granted. */
const RECENTRE = 8;

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/**
 * Turns device orientation readings into a gaze, relative to how the phone was
 * held at the first one.
 */
export function createTilt() {
  let neutral: Gaze | null = null;
  let smooth: Gaze = { yaw: 0, pitch: 0 };

  /** `beta` and `gamma` as in a deviceorientation event, in degrees. */
  return function read(
    beta: number,
    gamma: number,
    seconds: number,
    screenAngle = 0,
  ): Gaze {
    // Which way is down, as seen on the screen. Unlike beta and gamma, this
    // doesn't jump when the phone is upright.
    const b = radians(beta);
    const g = radians(gamma);
    const a = radians(screenAngle);
    const x = Math.cos(b) * Math.sin(g);
    const y = -Math.sin(b);
    const right = x * Math.cos(a) - y * Math.sin(a);
    const down = -(x * Math.sin(a) + y * Math.cos(a));
    const away = Math.cos(b) * Math.cos(g);

    const tilt = {
      yaw: Math.asin(Math.min(1, Math.max(-1, right))),
      pitch: Math.atan2(down, away),
    };

    neutral ??= tilt;
    const follow = 1 - Math.exp(-seconds / SMOOTHING);
    const recentre = 1 - Math.exp(-seconds / RECENTRE);
    const offset = {
      yaw: tilt.yaw - neutral.yaw,
      pitch: wrap(tilt.pitch - neutral.pitch),
    };
    neutral = {
      yaw: neutral.yaw + offset.yaw * recentre,
      pitch: neutral.pitch + offset.pitch * recentre,
    };

    const target = clampGaze({
      yaw: offset.yaw * GAIN,
      pitch: offset.pitch * GAIN,
    });
    smooth = {
      yaw: smooth.yaw + (target.yaw - smooth.yaw) * follow,
      pitch: smooth.pitch + (target.pitch - smooth.pitch) * follow,
    };
    return smooth;
  };
}

/** To between -π and π. */
function wrap(angle: number) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}
