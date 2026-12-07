"use client";

import { useEffect, useId, useRef } from "react";

/** How far the pupil can move, in units of the 24-unit drawing. */
const REACH = { x: 4, y: 2 };
/** Pixels from the logo at which the pupil has moved two thirds of that. */
const DISTANCE = 120;
/** Milliseconds without input before it glances around. */
const IDLE_AFTER = 3000;

/** The shape of the opened lids. */
const OUTLINE = "M0.8 12C4.6 2.2 19.4 2.2 23.2 12C19.4 21.8 4.6 21.8 0.8 12Z";

/** An eye that follows the pointer, glances around and blinks. */
export function LogoEye({ className }: { className?: string }) {
  const clipId = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const pupilRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const svg = svgRef.current!;
    const pupil = pupilRef.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let timer: ReturnType<typeof setTimeout>;

    /** From -1 to 1 each way. */
    function look(x: number, y: number) {
      pupil.style.transform = still.matches
        ? ""
        : `translate(${x * REACH.x}px, ${y * REACH.y}px)`;
    }

    function glance() {
      const random = () => Math.random() * 2 - 1;
      if (Math.random() < 0.35) look(0, 0);
      else look(random(), random());
      timer = setTimeout(glance, 1500 + Math.random() * 2500);
    }

    function onPointer({ clientX, clientY }: PointerEvent) {
      clearTimeout(timer);
      timer = setTimeout(glance, IDLE_AFTER);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = svg.getBoundingClientRect();
        if (box.width === 0) return; // in a part that's hidden at this width
        const x = clientX - (box.left + box.width / 2);
        const y = clientY - (box.top + box.height / 2);
        const distance = Math.hypot(x, y) || 1;
        const turn = 1 - Math.exp(-distance / DISTANCE);
        look((x / distance) * turn, (y / distance) * turn);
      });
    }

    timer = setTimeout(glance, IDLE_AFTER);
    const options = { passive: true };
    window.addEventListener("pointermove", onPointer, options);
    window.addEventListener("pointerdown", onPointer, options);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  return (
    <svg ref={svgRef} aria-hidden viewBox="0 0 24 24" className={className}>
      <clipPath id={clipId}>
        <path d={OUTLINE} />
      </clipPath>
      <g className="origin-center motion-safe:animate-blink">
        <path d={OUTLINE} className="fill-white" />
        <g clipPath={`url(#${clipId})`}>
          <g
            ref={pupilRef}
            data-logo-pupil
            className="transition-transform duration-200 ease-out"
          >
            <circle cx="12" cy="12" r="5" className="fill-primary-700" />
            <circle cx="12" cy="12" r="4.2" className="fill-primary-400" />
            <circle cx="12" cy="12" r="2.3" className="fill-navy-900" />
            <circle cx="13.3" cy="10.5" r="1" className="fill-white" />
          </g>
        </g>
      </g>
    </svg>
  );
}
