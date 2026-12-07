"use client";

import Script from "next/script";
import { useEffect } from "react";
import { linkEvent, track } from "@/lib/analytics";

const id = process.env.NEXT_PUBLIC_GA_ID;

/** Google Analytics, and counting clicks on call, WhatsApp and directions links. */
export function Analytics() {
  useEffect(() => {
    function onClick({ target }: MouseEvent) {
      const link = target instanceof Element && target.closest("a");
      const event = link && linkEvent(link.href);
      if (event) track(event);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  if (!id) return null;
  return (
    <>
      <Script id="ga" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());gtag("config",${JSON.stringify(id)});`}
      </Script>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
        strategy="lazyOnload"
      />
    </>
  );
}
