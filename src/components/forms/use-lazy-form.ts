"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";

/**
 * Loads a form as it's about to come into view: with its validation it's too big
 * for a page's first load. If it's hidden at this width, it never loads.
 * `load` must be the same function on every render.
 */
export function useLazyForm<P>(load: () => Promise<ComponentType<P>>) {
  const ref = useRef<HTMLDivElement>(null);
  const [Form, setForm] = useState<ComponentType<P>>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        load().then(
          (Loaded) => mounted && setForm(() => Loaded),
          () => mounted && setFailed(true),
        );
      },
      { rootMargin: "600px" },
    );
    observer.observe(ref.current!);
    return () => {
      mounted = false;
      observer.disconnect();
    };
  }, [load]);

  return { ref, Form, failed };
}
