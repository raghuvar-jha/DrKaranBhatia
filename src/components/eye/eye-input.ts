import type { EyeController } from "./eye-controller";

/**
 * Feeds mouse and touch input to the controller. Returns a function that stops.
 *
 * A mouse is followed anywhere on the page. A finger is only followed inside
 * `touchArea`, which needs `touch-action: pan-y` so that dragging sideways moves
 * the eye and dragging up or down still scrolls.
 */
export function attachEyeInput({
  controller,
  eye,
  touchArea,
  onInteract,
}: {
  controller: EyeController;
  eye: Element;
  touchArea: HTMLElement;
  onInteract: () => void;
}) {
  function locate({ clientX, clientY }: PointerEvent) {
    const box = eye.getBoundingClientRect();
    const x = clientX - (box.left + box.width / 2);
    const y = clientY - (box.top + box.height / 2);
    return {
      gaze: {
        yaw: (x / window.innerWidth) * 1.4,
        pitch: (y / window.innerHeight) * 1.4,
      },
      distance: Math.hypot(x, y) / (box.width / 2),
    };
  }

  // ---------- mouse ----------

  function onMouseMove(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    const { gaze, distance } = locate(event);
    controller.point(gaze, distance);
    onInteract();
  }

  function onMouseLeave(event: PointerEvent) {
    if (event.pointerType === "mouse") controller.release();
  }

  // ---------- touch and pen ----------

  let finger: number | null = null;

  function onTouchStart(event: PointerEvent) {
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    finger = event.pointerId;
    controller.touch(locate(event).gaze);
    controller.tap();
    onInteract();
  }

  function onTouchMove(event: PointerEvent) {
    if (event.pointerId === finger) controller.touch(locate(event).gaze);
  }

  // Also runs when the browser takes over the gesture to scroll.
  function onTouchEnd(event: PointerEvent) {
    if (event.pointerId !== finger) return;
    finger = null;
    controller.release();
  }

  const abort = new AbortController();
  const options = { passive: true, signal: abort.signal };
  const root = document.documentElement;

  window.addEventListener("pointermove", onMouseMove, options);
  root.addEventListener("pointerleave", onMouseLeave, options);
  touchArea.addEventListener("pointerdown", onTouchStart, options);
  touchArea.addEventListener("pointermove", onTouchMove, options);
  touchArea.addEventListener("pointerup", onTouchEnd, options);
  touchArea.addEventListener("pointercancel", onTouchEnd, options);

  return () => abort.abort();
}
