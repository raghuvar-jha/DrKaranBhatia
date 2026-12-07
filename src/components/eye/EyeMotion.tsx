"use client";

import { useRef, type RefObject } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/components/motion/gsap";
import type { EyeController } from "./eye-controller";

const DESKTOP = "(min-width: 64rem)";

/** Where the intro starts: looking to the left. */
const INTRO_YAW = -0.87;
/** Don't keep the rings waiting for a slow download of the 3D eye. */
const MAX_WAIT = 3000;

/**
 * The hero's GSAP animations. They only add offsets to the controller's gaze, so
 * the eye still follows the pointer meanwhile.
 *
 * `root` holds everything. Inside it, `data-eye-zoom` is scaled by the scroll
 * and `data-eye-intro` by the intro; `data-eye-ring` and `data-eye-dot` mark the
 * backdrop.
 */
export function EyeMotion({
  root,
  controller,
  is3d,
  live,
}: {
  root: RefObject<HTMLElement | null>;
  controller: EyeController;
  /** Whether there is, or will be, a 3D eye. Never under reduced motion. */
  is3d: boolean;
  /** The 3D eye is on screen. */
  live: boolean;
}) {
  const eyePlayed = useRef(false);
  const decorPlayed = useRef(false);

  // ---------- intro, once ----------

  useGSAP(
    (_, contextSafe) => {
      if (!is3d || !contextSafe) return;
      const duration = window.matchMedia(DESKTOP).matches ? 1.2 : 0.9;
      const decor = "[data-eye-ring], [data-eye-dot]";

      const playDecor = contextSafe((delay: number) => {
        decorPlayed.current = true;
        gsap
          .timeline({ delay, defaults: { ease: "power2.out" } })
          // Solid rings draw themselves; the dashed one has to fade in.
          .fromTo(
            "[data-eye-ring=solid]",
            { opacity: 1, strokeDasharray: 1, strokeDashoffset: 1 },
            {
              strokeDashoffset: 0,
              duration: duration * 0.7,
              stagger: 0.12,
              clearProps: "opacity,strokeDasharray,strokeDashoffset",
            },
          )
          .to(
            "[data-eye-ring=dashed], [data-eye-dot]",
            { opacity: 1, duration: 0.5, stagger: 0.1, clearProps: "opacity" },
            "<0.15",
          );
      });

      // Not gsap.delayedCall: GSAP's clock slows down on a busy page.
      let waiting: ReturnType<typeof setTimeout> | undefined;

      if (!decorPlayed.current) {
        gsap.set(decor, { opacity: 0 });
        if (live) playDecor(duration * 0.6);
        else waiting = setTimeout(() => playDecor(0), MAX_WAIT);
      }

      if (live && !eyePlayed.current) {
        eyePlayed.current = true;
        controller.recentre();
        const offset = { yaw: INTRO_YAW };
        controller.setIntroYaw(offset.yaw);
        gsap.to(offset, {
          yaw: 0,
          duration,
          ease: "power3.out",
          onUpdate: () => controller.setIntroYaw(offset.yaw),
        });
        // EyeCanvas fades itself in.
        gsap.from("[data-eye-intro]", {
          scale: 0.85,
          duration,
          ease: "power3.out",
          clearProps: "transform,translate,rotate,scale",
        });
      }

      return () => {
        clearTimeout(waiting);
        controller.setIntroYaw(0);
      };
    },
    { scope: root, dependencies: [is3d, live], revertOnUpdate: true },
  );

  // ---------- scrolling away ----------

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add({ motion: MOTION_OK, desktop: DESKTOP }, ({ conditions }) => {
        if (!conditions?.motion || !root.current) return;
        const desktop = conditions.desktop;
        const offset = { pitch: 0 };

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root.current.closest("[data-hero]") ?? root.current,
              start: "clamp(top top)",
              end: "bottom top",
              scrub: 0.4,
            },
            onUpdate: () => controller.setScrollPitch(offset.pitch),
          })
          .to(offset, { pitch: desktop ? 0.35 : 0.2 }, 0)
          .to("[data-eye-zoom]", { scale: desktop ? 0.9 : 0.95 }, 0);

        return () => controller.setScrollPitch(0);
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return null;
}
