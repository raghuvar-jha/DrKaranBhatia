import { CanvasTexture, SRGBColorSpace } from "three";
import { seededRandom } from "./random";

export type IrisColors = {
  /** Gradient from the pupil's edge (0) to the limbus (1). */
  gradient: [offset: number, color: string][];
  /** Glowing ring around the pupil, as "r,g,b". */
  collarette: string;
  /** Darkest and brightest of the light radial fibres. */
  fibres: [from: Rgb, to: Rgb];
};

type Rgb = [r: number, g: number, b: number];

/** The approved look: amber collarette, teal, deep navy limbus. */
export const TEAL_IRIS: IrisColors = {
  gradient: [
    [0, "#7a5a22"],
    [0.16, "#b08a3a"],
    [0.3, "#3e9fa5"],
    [0.62, "#1f7f8d"],
    [0.88, "#14506a"],
    [1, "#0b2a3f"],
  ],
  collarette: "214,160,70",
  fibres: [
    [150, 210, 210],
    [240, 255, 255],
  ],
};

/** Natural alternative, for the open client question in PLAN.md. */
export const BROWN_IRIS: IrisColors = {
  gradient: [
    [0, "#5a3413"],
    [0.16, "#9a6426"],
    [0.3, "#7d4a1e"],
    [0.62, "#5b3216"],
    [0.88, "#371d0e"],
    [1, "#1d0f08"],
  ],
  collarette: "196,134,58",
  fibres: [
    [170, 110, 60],
    [225, 170, 110],
  ],
};

/** Texture height covered by the pupil and the iris, measured from the pole. */
export const PUPIL_EXTENT = 0.058;
export const IRIS_EXTENT = 0.168;

// Everything is drawn in these units and scaled to the requested size, so every
// size has the same vessels and fibres in the same places.
const W = 2048;
const H = 1024;

/**
 * Paints the eyeball as an equirectangular map with the iris at the top pole.
 * Radial details in the iris are therefore vertical strokes here.
 */
export function createEyeTexture({
  size = 2048,
  iris = TEAL_IRIS,
  seed = 7,
}: {
  /** Width in pixels; the height is half of it. */
  size?: 2048 | 1024;
  iris?: IrisColors;
  seed?: number;
} = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size / 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas is not available");

  ctx.scale(size / W, size / W);
  // The order matters: both layers draw from the same random sequence.
  const random = seededRandom(seed);
  paintSclera(ctx, random);
  paintIris(ctx, random, iris);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function paintSclera(ctx: CanvasRenderingContext2D, random: () => number) {
  // White near the front, warmer and greyer toward the back.
  fillBand(ctx, 0, H, [
    [0, "#ffffff"],
    [0.35, "#fbfaf8"],
    [0.6, "#f1e9e6"],
    [1, "#d9c2bf"],
  ]);

  // Faint blood vessels creeping from the back toward the limbus.
  ctx.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    let x = random() * W;
    let y = H * (0.55 + random() * 0.45);
    const length = 30 + random() * 40;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 1.6 + random() * 1.6;
    for (let step = 0; step < length; step++) {
      x += (random() - 0.5) * 14;
      y -= 6 + random() * 6;
      ctx.lineTo(x, y);
      if (y < H * 0.24) break;
    }
    ctx.strokeStyle = `rgba(${170 + random() * 40},${40 + random() * 30},${45 + random() * 25},${0.1 + random() * 0.18})`;
    ctx.stroke();
  }
}

function paintIris(
  ctx: CanvasRenderingContext2D,
  random: () => number,
  { gradient, collarette, fibres }: IrisColors,
) {
  const pupil = H * PUPIL_EXTENT;
  const iris = H * IRIS_EXTENT;
  const depth = iris - pupil;

  // Limbal shadow blending into the sclera.
  fillBand(ctx, iris - 4, 38, [
    [0, "rgba(10,40,55,0.55)"],
    [1, "rgba(10,40,55,0)"],
  ]);

  fillBand(ctx, pupil, depth, gradient);

  // Radial fibres.
  const [from, to] = fibres;
  for (let i = 0; i < 2600; i++) {
    const x = random() * W;
    const y0 = pupil + random() * depth * 0.3;
    const y1 = y0 + depth * (0.25 + random() * 0.7);
    const light = random() > 0.5;
    const channel = (index: 0 | 1 | 2) =>
      from[index] + random() * (to[index] - from[index]);
    ctx.strokeStyle = light
      ? `rgba(${channel(0)},${channel(1)},${channel(2)},${0.08 + random() * 0.22})`
      : `rgba(5,30,45,${0.1 + random() * 0.25})`;
    ctx.lineWidth = 0.8 + random() * 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.bezierCurveTo(
      x + (random() - 0.5) * 10,
      y0 + (y1 - y0) * 0.3,
      x + (random() - 0.5) * 10,
      y0 + (y1 - y0) * 0.7,
      x + (random() - 0.5) * 6,
      Math.min(y1, iris),
    );
    ctx.stroke();
  }

  // Crypts.
  for (let i = 0; i < 160; i++) {
    const x = random() * W;
    const y = pupil + depth * (0.25 + random() * 0.5);
    ctx.fillStyle = `rgba(6,35,50,${0.15 + random() * 0.25})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 2 + random() * 6, 4 + random() * 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Golden collarette ring.
  fillBand(ctx, pupil, 34, [
    [0, `rgba(${collarette},0.85)`],
    [1, `rgba(${collarette},0)`],
  ]);

  // Pupil. Its size is animated by warping the texture; see eye-scene.ts.
  fillBand(ctx, 0, pupil + 5, [
    [0, "#020406"],
    [0.92, "#05080b"],
    [1, "rgba(5,8,11,0)"],
  ]);
}

/** Fills a full-width band with a vertical gradient. */
function fillBand(
  ctx: CanvasRenderingContext2D,
  y: number,
  height: number,
  stops: [offset: number, color: string][],
) {
  const gradient = ctx.createLinearGradient(0, y, 0, y + height);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, y, W, height);
}
