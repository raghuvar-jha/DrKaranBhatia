export type EyePose = {
  /** Radians; positive looks to the viewer's right. */
  yaw: number;
  /** Radians; positive looks down. */
  pitch: number;
  /** 1 is the resting size. */
  pupil: number;
  /** Eyelids: 0 is open and 1 is shut. */
  lid: number;
};

/**
 * The pose in the approved design. The poster shows it and the 3D eye starts in
 * it, so one can fade into the other: re-run `npm run eye:poster` if it changes.
 */
export const INITIAL_POSE: EyePose = {
  yaw: 0.32,
  pitch: -0.03,
  pupil: 1,
  lid: 0,
};

/** Share of the remaining distance covered per frame, at 60 frames a second. */
export const EASING = 0.08;
const SETTLED = 0.0005;

/** One step toward `target`, at the same speed whatever the frame rate. */
export function ease(
  current: number,
  target: number,
  seconds: number,
  easing = EASING,
) {
  return current + (target - current) * (1 - (1 - easing) ** (seconds * 60));
}

/** Eases `current` toward `target`. Returns false once it has arrived. */
export function easePose(current: EyePose, target: EyePose, seconds: number) {
  let moving = false;

  for (const key of ["yaw", "pitch", "pupil", "lid"] as const) {
    if (Math.abs(target[key] - current[key]) < SETTLED) {
      current[key] = target[key];
    } else {
      current[key] = ease(current[key], target[key], seconds);
      moving = true;
    }
  }

  return moving;
}
