import { ease, EASING, INITIAL_POSE, type EyePose } from "./pose";

/*
 * Decides where the eye looks. Plain state and maths: it knows nothing about
 * the DOM (see eye-input.ts), three.js or the clock. Time only passes in
 * update(), so it pauses along with the render loop.
 */

export type Gaze = Pick<EyePose, "yaw" | "pitch">;
export type GazeSource = "pointer" | "tilt" | "idle";

/** How far the eye can turn, in radians. */
export const YAW_LIMIT = 0.55;
export const PITCH_LIMIT = 0.4;

/** Seconds without input before the eye starts to glance around. */
export const IDLE_AFTER = 3;
/** Shortest and longest pause between glances, in seconds. */
export const GLANCE_HOLD = [1.5, 4] as const;
/** Glances stay near the centre, so the eye seems to look at the visitor. */
export const GLANCE_LIMIT: Gaze = { yaw: 0.35, pitch: 0.22 };
/** Covers 95% of the distance in 120ms. */
const GLANCE_EASING = 0.34;

/** Keeps up with a finger: covers 95% of the distance in under 200ms. */
const TOUCH_EASING = 0.25;
/** Seconds to keep looking where the finger lifted, so that a tap counts. */
export const TOUCH_HOLD = 0.8;
/** Finger distance from the eye's centre, in eye radii, that turns it 76%. */
const TOUCH_REACH = 0.6;

export const TREMOR = 0.01;

export const PUPIL_NEAR = 0.8;
export const PUPIL_FAR = 1.15;
const PUPIL_EASING = 0.12;
/** Pointer distances, in eye radii, at which the pupil is smallest and widest. */
const NEAR = 1;
const FAR = 5;
const TAP_SECONDS = 0.35;

/** Shortest and longest pause between blinks, in seconds. */
const BLINK_EVERY = [4, 7] as const;
const DOUBLE_BLINK_CHANCE = 0.15;
const DOUBLE_BLINK_GAP = 0.1;
const CLOSING = 0.06;
const SHUT = 0.02;
const OPENING = 0.07;
export const BLINK_SECONDS = CLOSING + SHUT + OPENING;

const CENTRE: Gaze = { yaw: 0, pitch: 0 };

export type EyeController = ReturnType<typeof createEyeController>;

export function createEyeController({
  initial = INITIAL_POSE,
  random = Math.random,
}: { initial?: EyePose; random?: () => number } = {}) {
  let time = 0;
  const current = { ...initial };

  let tilt: Gaze | null = null;
  let pointer: { gaze: Gaze; distance?: number } | null = null;
  let touching = false;
  /** When to stop looking where the finger lifted. */
  let releaseAt: number | null = null;
  let lastInput = 0;

  /** Where to look when nothing else has a say. */
  let resting: Gaze = { yaw: initial.yaw, pitch: initial.pitch };
  let nextGlance = IDLE_AFTER;
  let constrictedUntil = 0;

  /** Set by the GSAP animations and added to the gaze. */
  const offset = { yaw: 0, pitch: 0 };

  /** When the blinks that have been started began. */
  let blinks: number[] = [];
  let nextBlink: number | null = null;

  function blinkDelay() {
    const [shortest, longest] = BLINK_EVERY;
    return shortest + random() * (longest - shortest);
  }

  function getLid() {
    // Not on creation: that can be on the server, where Next.js doesn't allow
    // random values.
    nextBlink ??= time + blinkDelay();

    if (time >= nextBlink) {
      blinks = [nextBlink];
      if (random() < DOUBLE_BLINK_CHANCE) {
        blinks.push(nextBlink + BLINK_SECONDS + DOUBLE_BLINK_GAP);
      }
      nextBlink = time + blinkDelay();
    }
    return Math.max(0, ...blinks.map((start) => blinkAt(time - start)));
  }

  function noteInput() {
    lastInput = time;
    nextGlance = time + IDLE_AFTER;
  }

  function getSource(): GazeSource {
    const recent = time - lastInput < IDLE_AFTER;
    if (pointer && (touching || recent)) return "pointer";
    if (tilt) return "tilt";
    return "idle";
  }

  function glance() {
    if (random() < 0.3) {
      resting = CENTRE;
    } else {
      // A nearby point, drifting back toward the centre over time.
      const angle = random() * Math.PI * 2;
      const reach = 0.1 + random() * 0.2;
      resting = clampGaze(
        {
          yaw: resting.yaw * 0.5 + Math.cos(angle) * reach,
          pitch: resting.pitch * 0.5 + Math.sin(angle) * reach,
        },
        GLANCE_LIMIT,
      );
    }
    const [shortest, longest] = GLANCE_HOLD;
    nextGlance = time + shortest + random() * (longest - shortest);
  }

  function getGaze(source: GazeSource): Gaze {
    switch (source) {
      case "pointer":
        return pointer?.gaze ?? resting;
      case "tilt":
        return tilt ?? resting;
      case "idle":
        if (time >= nextGlance) glance();
        return resting;
    }
  }

  function getPupil(source: GazeSource) {
    if (time < constrictedUntil) return PUPIL_NEAR;
    if (source === "pointer" && pointer?.distance !== undefined) {
      return pupilForDistance(pointer.distance);
    }
    return 1;
  }

  function release() {
    pointer = null;
    touching = false;
    releaseAt = null;
    resting = CENTRE;
    noteInput();
  }

  return {
    /** What the eye is following right now. */
    get source() {
      return getSource();
    },

    /**
     * Follow a mouse. `distance` is how far it is from the eye's centre, in eye
     * radii.
     */
    point(gaze: Gaze, distance: number) {
      pointer = { gaze: clampGaze(gaze), distance };
      touching = false;
      releaseAt = null;
      noteInput();
    },

    /** Follow a finger until lift(). */
    touch(gaze: Gaze) {
      pointer = { gaze: clampGaze(gaze) };
      touching = true;
      releaseAt = null;
      noteInput();
    },

    /** The finger lifted: back to the centre after a moment. */
    lift() {
      if (!touching) return;
      touching = false;
      releaseAt = time + TOUCH_HOLD;
      noteInput();
    },

    /** The mouse left the window: back to the centre. */
    release,

    /** Look at the visitor unless there's something to follow. */
    recentre() {
      resting = CENTRE;
    },

    /** Turns the eye sideways during the intro, on top of where it looks. */
    setIntroYaw(yaw: number) {
      offset.yaw = yaw;
    },

    /** Turns the eye down as the hero scrolls away, on top of where it looks. */
    setScrollPitch(pitch: number) {
      offset.pitch = pitch;
    },

    /** Shrinks the pupil for a moment. */
    tap() {
      constrictedUntil = time + TAP_SECONDS;
    },

    /** Follow the device's tilt. `null` stops. */
    setTilt(gaze: Gaze | null) {
      tilt = gaze && clampGaze(gaze);
    },

    /** Moves time on and returns the pose to draw. */
    update(seconds: number): EyePose {
      time += seconds;
      if (releaseAt !== null && time >= releaseAt) release();
      const source = getSource();
      const gaze = getGaze(source);
      const glancing = source === "idle" && time - lastInput >= IDLE_AFTER;
      const followingFinger = touching || releaseAt !== null;
      const easing = followingFinger
        ? TOUCH_EASING
        : glancing
          ? GLANCE_EASING
          : EASING;

      current.yaw = ease(current.yaw, gaze.yaw, seconds, easing);
      current.pitch = ease(current.pitch, gaze.pitch, seconds, easing);
      current.pupil = ease(
        current.pupil,
        getPupil(source),
        seconds,
        PUPIL_EASING,
      );

      const tremor = tremorAt(time);
      return {
        ...clampGaze({
          yaw: current.yaw + offset.yaw + tremor.yaw,
          pitch: current.pitch + offset.pitch + tremor.pitch,
        }),
        pupil: current.pupil,
        lid: getLid(),
      };
    },
  };
}

export function clampGaze(
  { yaw, pitch }: Gaze,
  limit: Gaze = { yaw: YAW_LIMIT, pitch: PITCH_LIMIT },
): Gaze {
  return {
    yaw: clamp(yaw, -limit.yaw, limit.yaw),
    pitch: clamp(pitch, -limit.pitch, limit.pitch),
  };
}

/**
 * Looks at a finger `x` and `y` eye radii from the eye's centre. Near the centre
 * the iris stays about under the finger; further out it keeps the direction.
 */
export function gazeForTouch(x: number, y: number): Gaze {
  const distance = Math.hypot(x, y);
  if (distance === 0) return CENTRE;
  const turn = Math.tanh(distance / TOUCH_REACH) / distance;
  return { yaw: x * turn * YAW_LIMIT, pitch: y * turn * PITCH_LIMIT };
}

/** How far the lids are closed, `seconds` into a blink. */
export function blinkAt(seconds: number) {
  if (seconds <= 0 || seconds >= BLINK_SECONDS) return 0;
  if (seconds < CLOSING) return smoothstep(seconds / CLOSING);
  if (seconds <= CLOSING + SHUT) return 1;
  return smoothstep((BLINK_SECONDS - seconds) / OPENING);
}

/** Light reflex: small when the pointer is at the eye, wide when it's far away. */
export function pupilForDistance(radii: number) {
  const t = clamp((radii - NEAR) / (FAR - NEAR), 0, 1);
  return PUPIL_NEAR + (PUPIL_FAR - PUPIL_NEAR) * smoothstep(t);
}

/** Small unsteady movement, so the eye never looks frozen. Within ±TREMOR. */
export function tremorAt(time: number): Gaze {
  return {
    yaw: TREMOR * (0.6 * Math.sin(time * 5.3) + 0.4 * Math.sin(time * 13.7)),
    pitch: TREMOR * (0.6 * Math.sin(time * 6.1) + 0.4 * Math.sin(time * 11.9)),
  };
}

function smoothstep(t: number) {
  return t * t * (3 - 2 * t);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
