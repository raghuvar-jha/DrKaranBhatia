"use client";

import { Hand, MousePointer2 } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createLazyModule } from "@/components/motion/lazy-module";
import { Pill } from "@/components/ui/Pill";
import { cn } from "@/lib/utils";
import { hasDeviceMotion, requestDeviceMotion } from "./device-motion";
import { createEyeController } from "./eye-controller";
import type { EyeCanvasProps } from "./EyeCanvas";
import { useEyeCapability } from "./useEyeCapability";

const EyeCanvas = dynamic(
  // A failed download (e.g. a dropped connection) must not take the page down.
  () => import("./EyeCanvas").catch(() => ({ default: LoadFailed })),
  { ssr: false },
);

const useEyeAnimation = createLazyModule(() => import("./EyeMotion"));

function LoadFailed({ onFail }: EyeCanvasProps) {
  useEffect(() => onFail?.(), [onFail]);
  return null;
}

type EyeStageProps = {
  className?: string;
  poster: ReactNode;
  /** What the eye sits on. */
  backdrop: ReactNode;
} & Pick<EyeCanvasProps, "iris" | "lids">;

/**
 * Shows the poster, then swaps in the 3D eye once the
 * page has settled, on devices that can handle it.
 */
export function EyeStage({
  className,
  poster,
  backdrop,
  iris,
  lids,
}: EyeStageProps) {
  const capability = useEyeCapability();
  const idle = usePageIdle();
  const [failed, setFailed] = useState(false);
  const [live, setLive] = useState(false);
  const [interacted, setInteracted] = useState(false);

  const is3d = capability === "3d" && !failed;
  const root = useRef<HTMLDivElement>(null);
  const [controller] = useState(() => createEyeController());
  const animation = useEyeAnimation();
  const [motion, askForMotion] = useDeviceMotion(live);

  const status = !is3d ? "static" : live ? "live" : "loading";

  return (
    <div
      ref={root}
      className={cn(
        "relative isolate flex w-full flex-col items-center",
        className,
      )}
    >
      <div
        data-eye-touch
        onClick={askForMotion}
        // Sideways drags move the eye; up and down still scrolls the page.
        className="flex w-full touch-pan-y touch-pinch-zoom justify-center select-none"
      >
        <div
          data-eye={status}
          data-eye-zoom
          className="relative size-[min(70vw,340px,max(200px,32svh))] shrink-0 max-lg:mb-14 lg:size-[400px]"
        >
          {backdrop}
          <div
            className={cn(
              "absolute inset-0",
              // Crossfades with the canvas.
              status === "live" && "opacity-0 transition-opacity duration-300",
              status === "static" && "motion-safe:animate-float",
            )}
          >
            {poster}
          </div>
          {is3d && idle && (
            <div data-eye-intro className="absolute inset-0">
              <EyeCanvas
                className="size-full"
                controller={controller}
                iris={iris}
                lids={lids}
                motion={motion}
                onLiveChange={setLive}
                onInteract={() => setInteracted(true)}
                onFail={() => setFailed(true)}
              />
            </div>
          )}
          {is3d && <Hint visible={live && !interacted} />}
        </div>
      </div>

      {animation && (
        <animation.EyeMotion
          root={root}
          controller={controller}
          is3d={is3d}
          live={live}
        />
      )}
    </div>
  );
}

/**
 * Whether the eye follows the phone's tilt: always, where that's allowed. iPhones
 * only allow it once the visitor agrees, and only let us ask during a tap, so the
 * first tap on the eye asks. Elsewhere asking shows nothing.
 */
function useDeviceMotion(live: boolean) {
  const [granted, setGranted] = useState(false);
  const asked = useRef(false);
  // The eye is never live on the server.
  const available = live && hasDeviceMotion();

  async function ask() {
    if (!available || asked.current) return;
    asked.current = true;
    setGranted(await requestDeviceMotion());
  }

  // "granted" makes it listen afresh: iPhones may ignore earlier listeners.
  const motion = available && (granted ? "granted" : "on");
  return [motion, ask] as const;
}

/** Invites the visitor to play. Lingers for a moment after they've started. */
function Hint({ visible }: { visible: boolean }) {
  const pill = "bg-white font-medium whitespace-nowrap";

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-full left-1/2 mt-3 -translate-x-1/2 transition-opacity duration-500 lg:mt-7",
        visible ? "opacity-100" : "opacity-0 delay-1000",
      )}
    >
      <Pill icon={MousePointer2} className={cn(pill, "pointer-coarse:hidden")}>
        Move your cursor — the eye follows you
      </Pill>
      <Pill
        icon={Hand}
        className={cn(pill, "hidden pointer-coarse:inline-flex")}
      >
        Touch and drag — the eye follows you
      </Pill>
    </div>
  );
}

/** True once the page has loaded and the browser has nothing better to do. */
function usePageIdle() {
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    let cancelIdle = () => {};

    function wait() {
      // Safari doesn't have requestIdleCallback.
      if ("requestIdleCallback" in window) {
        const id = requestIdleCallback(() => setIdle(true), { timeout: 2000 });
        cancelIdle = () => cancelIdleCallback(id);
      } else {
        const id = setTimeout(() => setIdle(true), 300);
        cancelIdle = () => clearTimeout(id);
      }
    }

    if (document.readyState === "complete") wait();
    else window.addEventListener("load", wait, { once: true });

    return () => {
      window.removeEventListener("load", wait);
      cancelIdle();
    };
  }, []);

  return idle;
}
