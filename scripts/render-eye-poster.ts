/**
 * Renders public/images/eye-poster.webp from the 3D eye: `npm run eye:poster`.
 *
 * Uses the dev server on port 3000 if it's running (or EYE_URL), and otherwise
 * starts one. Run it again after changing the eye's look or INITIAL_POSE.
 */
import { spawn } from "node:child_process";
import { mkdir, stat } from "node:fs/promises";
import { chromium } from "playwright";
import sharp from "sharp";

const OUTPUT = "public/images/eye-poster.webp";
const SIZE = 800;
const MAX_BYTES = 60 * 1024;

async function isUp(url: string) {
  return fetch(url).then(
    (response) => response.ok,
    () => false,
  );
}

/** Resolves to the page's URL and a function that stops any server we started. */
async function ensureServer() {
  const running = process.env.EYE_URL ?? "http://localhost:3000/dev/eye";
  if (await isUp(running)) return { url: running, stop: () => {} };
  if (process.env.EYE_URL) throw new Error(`Can't open ${running}`);

  console.log("Starting the dev server…");
  const url = "http://localhost:3999/dev/eye";
  const server = spawn("node_modules/.bin/next", ["dev", "-p", "3999"], {
    stdio: "ignore",
  });
  const stop = () => void server.kill();
  for (let attempt = 0; attempt < 60; attempt++) {
    if (await isUp(url)) return { url, stop };
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  stop();
  throw new Error("The dev server didn't start");
}

/** PNG of the eye with everything around it transparent. */
async function takeScreenshot(url: string) {
  const browser = await chromium.launch({
    // Software rendering gives the same picture on every machine.
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
      deviceScaleFactor: 2, // the eye is 400px wide here
    });
    await page.goto(url);
    const eye = page.locator("[data-eye-playground]");
    await eye.locator("[data-live]").waitFor({ timeout: 60_000 });
    await page.addStyleTag({
      content: `
        html, body, body * { background: transparent !important; }
        body * { visibility: hidden; transition: none !important; }
        nextjs-portal { display: none; }
        /* At whole pixels, so the picture is exactly square. */
        [data-eye-playground] { position: fixed !important; inset: 0 auto auto 0; margin: 0; }
        [data-eye-playground], [data-eye-playground] * { visibility: visible; }
      `,
    });
    return await eye.screenshot({ omitBackground: true });
  } finally {
    await browser.close();
  }
}

async function main() {
  const { url, stop } = await ensureServer();
  try {
    const png = await takeScreenshot(url);
    const { width, height } = await sharp(png).metadata();
    if (width !== SIZE || height !== SIZE) {
      throw new Error(`Expected ${SIZE}×${SIZE}, got ${width}×${height}`);
    }
    await mkdir("public/images", { recursive: true });
    await sharp(png).webp({ quality: 84, effort: 6 }).toFile(OUTPUT);
  } finally {
    stop();
  }

  const { size } = await stat(OUTPUT);
  console.log(`${OUTPUT}: ${(size / 1024).toFixed(1)} KB`);
  if (size > MAX_BYTES) throw new Error("The poster is over 60 KB");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
