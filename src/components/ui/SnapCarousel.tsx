"use client";

import { Children, useState, type ReactNode, type UIEvent } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

type SnapCarouselProps = {
  /** The cards. */
  children: ReactNode;
  /** Grid columns from `lg`, where there's room for all the cards. */
  className?: string;
};

/**
 * Cards that swipe sideways with CSS scroll-snap below `lg`, with a peek of the
 * next one, and form a grid above it. Goes straight inside a Container.
 */
export function SnapCarousel({ children, className }: SnapCarouselProps) {
  const cards = Children.toArray(children);
  const [current, setCurrent] = useState(0);

  function onScroll({ currentTarget: row }: UIEvent<HTMLElement>) {
    const range = row.scrollWidth - row.clientWidth;
    if (range <= 0) return;
    setCurrent(Math.round((row.scrollLeft / range) * (cards.length - 1)));
  }

  return (
    <>
      <Reveal
        as="ul"
        stagger
        onScroll={onScroll}
        className={cn(
          // Out to the screen's edges, with room for the cards' shadows. Positioned, so
          // that it clips the cards' absolutely positioned screen-reader text.
          "relative -mx-5 -my-2 flex snap-x snap-mandatory scroll-px-5 [scrollbar-width:none] gap-4 overflow-x-auto px-5 pt-2 pb-6 md:-mx-8 md:scroll-px-8 md:px-8",
          "lg:m-0 lg:grid lg:overflow-visible lg:p-0",
          className,
        )}
      >
        {cards.map((card, index) => (
          <li
            key={index}
            className="w-[85%] shrink-0 snap-start sm:w-[calc(50%-1.5rem)] lg:w-auto"
          >
            {card}
          </li>
        ))}
      </Reveal>
      {cards.length > 1 && (
        <div aria-hidden className="mt-1 flex justify-center gap-2 lg:hidden">
          {cards.map((_, index) => (
            <span
              key={index}
              className={cn(
                "h-2 rounded-full transition-all motion-reduce:transition-none",
                index === current ? "w-6 bg-primary-500" : "w-2 bg-primary-200",
              )}
            />
          ))}
        </div>
      )}
    </>
  );
}
