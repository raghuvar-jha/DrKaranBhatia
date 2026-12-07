"use client";

import { useSyncExternalStore } from "react";

/**
 * Makes a hook that loads a module once a component using it is on the page,
 * and returns null until then. For GSAP: it's too big for the first load, and
 * everything works without it. If the download fails, it stays null.
 */
export function createLazyModule<T>(load: () => Promise<T>) {
  let loaded: T | null = null;
  let started = false;
  const listeners = new Set<() => void>();

  function subscribe(listener: () => void) {
    listeners.add(listener);
    if (!started) {
      started = true;
      load().then(
        (result) => {
          loaded = result;
          for (const notify of listeners) notify();
        },
        () => {
          started = false; // try again on the next page
        },
      );
    }
    return () => void listeners.delete(listener);
  }

  return function useLazyModule() {
    return useSyncExternalStore(
      subscribe,
      () => loaded,
      () => null,
    );
  };
}
