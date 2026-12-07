"use client";

import { useRef, type RefObject } from "react";
import { gsap, MOTION_OK, useGSAP } from "./gsap";

/**
 * Longest the hero can have been on screen, in milliseconds, for it to still
 * animate in. Later than that, it would vanish while being read.
 */
const MAX_SHOWN = 800;

/** The animation behind <HeroMotion>. */
export function HeroEffect({
  target: ref,
  getShownAt,
}: {
  target: RefObject<HTMLElement | null>;
  /** When the hero appeared, on the clock of performance.now(). */
  getShownAt: () => number;
}) {
  const played = useRef(false);

  useGSAP(
    () => {
      if (played.current) return;
      if (performance.now() - getShownAt() > MAX_SHOWN) return;
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        // Opacity rather than autoAlpha: `visibility: hidden` would make
        // keyboard users skip the buttons.
        const shared = {
          opacity: 0,
          duration: 0.8,
          ease: "power3.out",
          clearProps: "transform,translate,rotate,scale,opacity",
        };
        gsap.from("[data-hero-item]", {
          ...shared,
          y: 24,
          stagger: 0.08,
          onComplete: () => {
            played.current = true;
          },
        });
        gsap.from("[data-hero-panel]", { ...shared, x: 24, delay: 0.3 });
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return null;
}
