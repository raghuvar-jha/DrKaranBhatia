"use client";

import { useRef, type ComponentProps, type ElementType } from "react";
import { useEffects } from "./use-effects";

type RevealProps = ComponentProps<"div"> & {
  as?: ElementType;
  /** Animate the direct children one after another instead of the whole block. */
  stagger?: boolean;
};

/**
 * Fades content up the first time it scrolls into view. The hidden state is set
 * from JS, so content stays visible without it.
 */
export function Reveal({
  as: Tag = "div",
  stagger = false,
  ...props
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const effects = useEffects();

  return (
    <>
      <Tag ref={ref} {...props} />
      {effects && <effects.RevealEffect target={ref} stagger={stagger} />}
    </>
  );
}
