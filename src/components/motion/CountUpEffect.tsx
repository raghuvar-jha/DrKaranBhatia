"use client";

import { useRef, type RefObject } from "react";
import { parseCountUp } from "./count-up";
import {
  gsap,
  isAlreadyInView,
  MOTION_OK,
  SCROLL_START,
  useGSAP,
} from "./gsap";

/** The animation behind <CountUp>. */
export function CountUpEffect({
  target: ref,
  value,
}: {
  target: RefObject<HTMLElement | null>;
  value: string;
}) {
  const played = useRef(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const root = ref.current;
        const real = root?.firstElementChild;
        const parts = parseCountUp(value);
        if (!root || !real || !parts) return;
        if (played.current || isAlreadyInView(root)) return;

        const overlay = document.createElement("span");
        overlay.setAttribute("aria-hidden", "true");
        overlay.className = "absolute inset-0 whitespace-nowrap";
        overlay.textContent = parts.format(0);
        root.append(overlay);
        gsap.set(real, { opacity: 0 });

        function finish() {
          overlay.remove();
          gsap.set(real!, { clearProps: "opacity" });
        }

        const counter = { value: 0 };
        gsap.to(counter, {
          value: parts.target,
          duration: 1.6,
          ease: "power2.out",
          scrollTrigger: {
            trigger: root,
            start: SCROLL_START,
            once: true,
            onEnter: () => {
              played.current = true;
            },
          },
          onUpdate: () => {
            overlay.textContent = parts.format(counter.value);
          },
          onComplete: finish,
        });

        return finish;
      });

      return () => mm.revert();
    },
    { scope: ref, dependencies: [value], revertOnUpdate: true },
  );

  return null;
}
