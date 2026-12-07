"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
} from "react";
import { useEffects } from "./use-effects";

const noSubscription = () => () => {};

/**
 * Section whose content animates in once: `data-hero-item` elements rise one
 * after another, and a `data-hero-panel` slides in from the right.
 */
export function HeroMotion(props: ComponentProps<"section">) {
  const ref = useRef<HTMLElement>(null);
  const mountedAt = useRef<number>(null);
  const effects = useEffects();

  // True only in the first render of server-rendered HTML.
  const hydrating = useSyncExternalStore(
    noSubscription,
    () => false,
    () => true,
  );
  const [wasServerRendered] = useState(hydrating);

  useEffect(() => {
    mountedAt.current ??= performance.now();
  }, []);

  function getShownAt() {
    const [paint] = performance.getEntriesByName("first-contentful-paint");
    if (wasServerRendered && paint) return paint.startTime;
    return mountedAt.current ?? performance.now();
  }

  return (
    <>
      <section ref={ref} {...props} />
      {effects && <effects.HeroEffect target={ref} getShownAt={getShownAt} />}
    </>
  );
}
