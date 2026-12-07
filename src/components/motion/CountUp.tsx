"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";
import { useEffects } from "./use-effects";

type CountUpProps = {
  /** e.g. "45,000+" */
  value: string;
  className?: string;
};

/**
 * Counts up to a number the first time it scrolls into view.
 *
 * The real value always stays in the page, for search engines, screen readers
 * and no-JS, and it reserves the width. The counter is a temporary overlay.
 */
export function CountUp({ value, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const effects = useEffects();

  return (
    <>
      <span ref={ref} className={cn("relative inline-block", className)}>
        <span>{value}</span>
      </span>
      {effects && <effects.CountUpEffect target={ref} value={value} />}
    </>
  );
}
