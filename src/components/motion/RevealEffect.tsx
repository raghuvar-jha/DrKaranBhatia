"use client";

import { useRef, type RefObject } from "react";
import {
  gsap,
  isAlreadyInView,
  MOTION_OK,
  SCROLL_START,
  useGSAP,
} from "./gsap";

/** The animation behind <Reveal>. */
export function RevealEffect({
  target: ref,
  stagger,
}: {
  target: RefObject<HTMLElement | null>;
  stagger: boolean;
}) {
  const played = useRef(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const root = ref.current;
        if (!root || played.current || isAlreadyInView(root)) return;
        const targets = stagger ? Array.from(root.children) : [root];
        if (targets.length === 0) return;

        // CSS transitions (e.g. a card's hover lift) would fight the tween.
        gsap.set(targets, { transition: "none" });
        // Opacity rather than autoAlpha: `visibility: hidden` would make
        // keyboard users skip every link they haven't scrolled to yet.
        gsap.fromTo(
          targets,
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: "power3.out",
            stagger: stagger ? 0.06 : 0,
            clearProps: "transform,translate,rotate,scale,opacity,transition",
            scrollTrigger: {
              trigger: root,
              start: SCROLL_START,
              once: true,
              onEnter: () => {
                played.current = true;
              },
            },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return null;
}
