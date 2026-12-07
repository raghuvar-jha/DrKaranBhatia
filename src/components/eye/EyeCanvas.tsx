"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { watchDeviceMotion } from "./device-motion";
import { createEyeController, type EyeController } from "./eye-controller";
import { attachEyeInput } from "./eye-input";
import {
  buildEyeScene,
  SKIN_LIDS,
  TEAL_LIDS,
  type EyeScene,
} from "./eye-scene";
import { BROWN_IRIS, TEAL_IRIS } from "./eye-texture";
import { easePose, INITIAL_POSE, type EyePose } from "./pose";
import { createQualityMonitor } from "./quality-monitor";
import { createRenderLoop } from "./render-loop";

const irises = { teal: TEAL_IRIS, brown: BROWN_IRIS };
const lidColors = { skin: SKIN_LIDS, teal: TEAL_LIDS, none: undefined };

export type EyeCanvasProps = {
  /**
   * Where to look, changes being eased. Without it the eye is alive: it follows
   * the pointer and glances around.
   */
  pose?: EyePose;
  /** To steer the eye from outside. */
  controller?: EyeController;
  iris?: keyof typeof irises;
  /**
   * Eyelid colour for the blink; "none" squashes the eye instead.
   * TODO(content): PLAN.md open question 6, skin or teal.
   */
  lids?: keyof typeof lidColors;
  /** Defaults to what suits the device. */
  mobile?: boolean;
  /** Follow the device's tilt. Ask for permission first. */
  motion?: false | "on" | "granted";
  /** True once the first frame is on screen, false when it's taken down. */
  onLiveChange?: (live: boolean) => void;
  /** The visitor moved the mouse, or touched the eye. */
  onInteract?: () => void;
  /** 3D doesn't work here, or is too slow. */
  onFail?: () => void;
  className?: string;
};

/**
 * The 3D eye. Pulls in three.js, so load it with next/dynamic and `ssr: false`.
 * Fills its wrapper, which starts transparent and fades in after the first frame.
 * The nearest `data-eye-touch` ancestor is where touches count as playing with it.
 */
export default function EyeCanvas({
  pose,
  controller: sharedController,
  iris = "teal",
  lids = "skin",
  mobile,
  motion = false,
  onLiveChange,
  onInteract,
  onFail,
  className,
}: EyeCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const holderRef = useRef<HTMLDivElement>(null);
  const [ownController] = useState(() => createEyeController());
  const controller = sharedController ?? ownController;
  const moveToRef = useRef<(pose?: EyePose) => void>(null);

  const getPose = useEffectEvent(() => pose);
  const handleLiveChange = useEffectEvent((live: boolean) =>
    onLiveChange?.(live),
  );
  const handleInteract = useEffectEvent(() => onInteract?.());
  const handleFail = useEffectEvent(() => onFail?.());

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const holder = holderRef.current;
    if (!wrapper || !holder) return;

    // A fresh canvas each time: a WebGL context can't be given up and reused.
    const canvas = document.createElement("canvas");
    canvas.className = "block size-full";
    holder.append(canvas);

    let scene: EyeScene;
    try {
      scene = buildEyeScene(canvas, {
        mobile: mobile ?? isMobile(),
        iris: irises[iris],
        lids: lidColors[lids],
      });
    } catch {
      canvas.remove();
      handleFail();
      return;
    }

    let compiled = false;
    let onScreen = false;
    let live = false;
    let disposed = false;
    let squash = false;

    let target = getPose();
    const current = { ...(target ?? INITIAL_POSE) };
    const sampleQuality = createQualityMonitor();

    const loop = createRenderLoop({
      onFrame(seconds) {
        let animating = true;
        if (target) animating = easePose(current, target, seconds);
        else Object.assign(current, controller.update(live ? seconds : 0));

        scene.gaze.rotation.set(current.pitch, current.yaw, 0);
        scene.setPupil(current.pupil);
        scene.setLid(current.lid, squash);
        scene.renderer.render(scene.scene, scene.camera);

        if (!live) {
          live = true;
          wrapper.dataset.live = "";
          handleLiveChange(true);
        }
        return animating;
      },
      onFrameTime(milliseconds) {
        const action = sampleQuality(milliseconds);
        if (action === "reduce") {
          scene.renderer.setPixelRatio(1);
          squash = true;
        }
        if (action === "give-up") fail();
      },
    });

    moveToRef.current = (pose) => {
      target = pose;
      loop.invalidate();
    };

    function updateActive() {
      loop.setActive(!disposed && compiled && onScreen && !document.hidden);
    }

    function fail() {
      if (disposed) return;
      disposed = true;
      updateActive();
      handleFail();
    }

    const visibility = new IntersectionObserver((entries) => {
      onScreen = entries.at(-1)?.isIntersecting ?? false;
      updateActive();
    });
    visibility.observe(canvas);

    const size = new ResizeObserver(() => {
      scene.resize();
      loop.invalidate();
    });
    size.observe(canvas);

    document.addEventListener("visibilitychange", updateActive);
    canvas.addEventListener("webglcontextlost", fail);

    const detachInput = attachEyeInput({
      controller,
      eye: canvas,
      touchArea: wrapper.closest<HTMLElement>("[data-eye-touch]") ?? wrapper,
      onInteract: () => {
        if (live) handleInteract();
      },
    });

    function start() {
      compiled = true;
      updateActive();
    }

    // Compile the shaders without blocking the page, where the browser can.
    if (scene.renderer.extensions.has("KHR_parallel_shader_compile")) {
      scene.renderer
        .compileAsync(scene.scene, scene.camera)
        .then(start)
        .catch(fail);
    } else {
      start();
    }

    return () => {
      disposed = true;
      updateActive();
      moveToRef.current = null;
      detachInput();
      visibility.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", updateActive);
      canvas.removeEventListener("webglcontextlost", fail);
      scene.dispose();
      // Browsers allow only a few contexts, so don't wait for garbage collection.
      if (!scene.renderer.getContext().isContextLost()) {
        scene.renderer.forceContextLoss();
      }
      canvas.remove();
      if (live) {
        delete wrapper.dataset.live;
        handleLiveChange(false);
      }
    };
  }, [controller, iris, lids, mobile]);

  useEffect(() => {
    if (!motion) return;
    const stop = watchDeviceMotion(controller.setTilt);
    return () => {
      stop();
      controller.setTilt(null);
    };
  }, [controller, motion]);

  useEffect(() => {
    moveToRef.current?.(pose);
  }, [pose]);

  return (
    <div
      ref={wrapperRef}
      className={cn(
        "opacity-0 transition-opacity duration-400 data-live:opacity-100",
        className,
      )}
    >
      <div ref={holderRef} aria-hidden className="size-full" />
    </div>
  );
}

function isMobile() {
  return window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
}
