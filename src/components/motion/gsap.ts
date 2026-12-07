"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Media query for gsap.matchMedia(). Animations are skipped for people who
 * prefer reduced motion, and undone when printing so nothing prints invisible.
 */
export const MOTION_OK = "screen and (prefers-reduced-motion: no-preference)";

/** Where scroll animations begin. `clamp` so the end of a page still triggers. */
export const SCROLL_START = "clamp(top 85%)";

/**
 * True when an element is already on screen (or above it) as its animation is
 * set up. The server-rendered content has been painted by then, so hiding it to
 * animate it in would make it flicker.
 */
export function isAlreadyInView(element: Element) {
  return element.getBoundingClientRect().top < window.innerHeight * 0.85;
}

export { gsap, ScrollTrigger, useGSAP };
