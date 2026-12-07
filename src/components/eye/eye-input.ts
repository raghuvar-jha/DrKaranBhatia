import { gazeForTouch, type EyeController } from "./eye-controller";

/**
 * Feeds mouse and touch input to the controller. Returns a function that stops.
 *
 * Both are followed anywhere on the page. Touches inside `touchArea` also count
 * as playing with the eye.
 *
 * Fingers use touch events, because pointer events stop as soon as the browser
 * starts to scroll: the eye would lose a thumb that moves up or down.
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

  // ---------- touch ----------

  let finger: {
    id: number;
    /**
     * The eye when the finger landed. While scrolling, the eye moves along with
     * the finger, so compared to where it is now the finger would stand still.
     */
    box: DOMRect;
  } | null = null;

  function follow({ clientX, clientY }: Touch, box: DOMRect) {
    const radius = box.width / 2;
    if (radius === 0) return;
    controller.touch(
      gazeForTouch(
        (clientX - box.left) / radius - 1,
        (clientY - box.top) / radius - 1,
      ),
    );
  }

  function findFinger(touches: TouchList) {
    return Array.from(touches).find(
      ({ identifier }) => identifier === finger?.id,
    );
  }

  function onTouchStart(event: TouchEvent) {
    if (event.touches.length > 1) return; // already following the first
    const touch = event.touches[0];
    finger = { id: touch.identifier, box: eye.getBoundingClientRect() };
    follow(touch, finger.box);

    if (event.target instanceof Node && touchArea.contains(event.target)) {
      controller.tap();
      onInteract();
    }
  }

  function onTouchMove(event: TouchEvent) {
    const touch = findFinger(event.touches);
    if (touch && finger) follow(touch, finger.box);
  }

  function onTouchEnd(event: TouchEvent) {
    if (!findFinger(event.changedTouches)) return;
    finger = null;
    controller.lift();
  }

  const abort = new AbortController();
  const options = { passive: true, signal: abort.signal };
  const root = document.documentElement;

  window.addEventListener("pointermove", onMouseMove, options);
  root.addEventListener("pointerleave", onMouseLeave, options);
  window.addEventListener("touchstart", onTouchStart, options);
  window.addEventListener("touchmove", onTouchMove, options);
  window.addEventListener("touchend", onTouchEnd, options);
  window.addEventListener("touchcancel", onTouchEnd, options);

  return () => abort.abort();
}
