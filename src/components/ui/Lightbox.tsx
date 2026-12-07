"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Photo } from "./Gallery";

type LightboxProps = {
  photos: Photo[];
  /** Index of the photo to open with. */
  start: number;
  onClose: () => void;
};

const roundButton =
  "flex size-12 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 disabled:invisible";

/**
 * Photos side by side in a strip that snaps, so swiping is the browser's own
 * scrolling. Arrow keys and buttons scroll it too.
 */
export function Lightbox({ photos, start, onClose }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stripRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(start);
  // The photo to stay on when the window changes size, e.g. a phone is turned.
  const indexRef = useRef(start);
  const widthRef = useRef(0);

  useEffect(() => {
    const dialog = dialogRef.current!;
    const strip = stripRef.current!;
    const opener = document.activeElement;
    if (!dialog.open) dialog.showModal();

    const observer = new ResizeObserver(() => {
      widthRef.current = strip.clientWidth;
      strip.scrollTo({
        left: indexRef.current * strip.clientWidth,
        behavior: "instant",
      });
    });
    observer.observe(strip);
    return () => {
      observer.disconnect();
      dialog.close();
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  function onScroll() {
    const strip = stripRef.current!;
    // Turning the phone scrolls too, before the observer has put it right.
    if (strip.clientWidth !== widthRef.current) return;
    const next = Math.round(strip.scrollLeft / strip.clientWidth);
    indexRef.current = next;
    setIndex(next);
  }

  function go(step: number) {
    const strip = stripRef.current!;
    const next = Math.min(Math.max(index + step, 0), photos.length - 1);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.scrollTo({
      left: next * strip.clientWidth,
      behavior: still ? "instant" : "smooth",
    });
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    go(step);
  }

  const photo = photos[index];
  return (
    <dialog
      ref={dialogRef}
      aria-label="Photo viewer"
      onClose={onClose}
      onKeyDown={onKeyDown}
      className="m-0 h-dvh max-h-none w-full max-w-none flex-col bg-navy-900/95 text-white backdrop:bg-navy-900 open:flex"
    >
      <div className="flex shrink-0 items-center justify-between p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <p className="pl-2 text-small tabular-nums">
          {index + 1} / {photos.length}
        </p>
        <button
          type="button"
          aria-label="Close"
          onClick={() => dialogRef.current?.close()}
          className={roundButton}
        >
          <X aria-hidden className="size-6" />
        </button>
      </div>
      <ul
        ref={stripRef}
        onScroll={onScroll}
        className="flex min-h-0 flex-1 snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-contain"
      >
        {photos.map(({ id, imageUrl, alt }, slide) => (
          <li
            key={id}
            aria-hidden={slide !== index}
            className="relative h-full w-full shrink-0 snap-center snap-always"
          >
            {/* Only what's on screen, and its neighbours. */}
            {Math.abs(slide - index) <= 1 && (
              <Image
                src={imageUrl}
                alt={alt}
                fill
                sizes="100vw"
                className="object-contain px-3 md:px-20"
              />
            )}
          </li>
        ))}
      </ul>
      <div className="flex shrink-0 items-center justify-between gap-3 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          aria-label="Previous photo"
          disabled={index === 0}
          onClick={() => go(-1)}
          className={roundButton}
        >
          <ChevronLeft aria-hidden className="size-6" />
        </button>
        <p role="status" className="text-center text-small">
          <span className="sr-only">
            Photo {index + 1} of {photos.length}:{" "}
          </span>
          {photo?.title ?? photo?.alt}
        </p>
        <button
          type="button"
          aria-label="Next photo"
          disabled={index === photos.length - 1}
          onClick={() => go(1)}
          className={roundButton}
        >
          <ChevronRight aria-hidden className="size-6" />
        </button>
      </div>
    </dialog>
  );
}
