/**
 * Draws the site's icons and the pictures for shared links: `npm run icons`.
 * Run it again when the logo or a service's picture changes.
 */
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { parse } from "node:path";
import sharp from "sharp";
import { BRAND } from "@/lib/brand";

// lucide's "eye", as in the header.
const logo = (radius: number, scale: number) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
  <linearGradient id="g" x2="1" y2="1"><stop stop-color="${BRAND.tealLight}"/><stop offset="1" stop-color="${BRAND.tealDark}"/></linearGradient>
  <rect width="48" height="48" rx="${radius}" fill="url(#g)"/>
  <g transform="translate(24 24) scale(${scale}) translate(-12 -12)" fill="none" stroke="${BRAND.white}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/>
    <circle cx="12" cy="12" r="3"/>
  </g>
</svg>`;

const png = (svg: string, size: number) =>
  sharp(Buffer.from(svg), { density: 72 * (size / 48) })
    .resize(size, size)
    .png()
    .toBuffer();

async function main() {
  await mkdir("public/icons", { recursive: true });
  await mkdir("src/assets/og", { recursive: true });

  const rounded = logo(12, 1.4);
  const square = logo(0, 1.3); // phones cut the corners themselves
  await writeFile("src/app/icon.svg", rounded.trim());
  await writeFile("src/app/favicon.ico", ico(await png(rounded, 32), 32));
  await writeFile("src/app/apple-icon.png", await png(square, 180));
  await writeFile("public/icons/icon-192.png", await png(rounded, 192));
  await writeFile("public/icons/icon-512.png", await png(rounded, 512));
  await writeFile(
    "public/icons/icon-maskable-512.png",
    await png(logo(0, 1.1), 512),
  );

  // The renderer of shared-link pictures can't read WebP.
  const services = "public/images/services";
  const pictures = [
    ["eye", "public/images/eye-poster.webp"],
    ...(await readdir(services)).map((file) => [
      parse(file).name,
      `${services}/${file}`,
    ]),
  ];
  for (const [name, file] of pictures) {
    await sharp(file)
      .resize(348, 348)
      .png({ palette: true })
      .toFile(`src/assets/og/${name}.png`);
  }
}

/** An .ico file is a PNG with a header. */
function ico(image: Buffer, size: number) {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2); // icon
  header.writeUInt16LE(1, 4); // one image
  header.writeUInt8(size, 6);
  header.writeUInt8(size, 7);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(image.length, 14);
  header.writeUInt32LE(header.length, 18);
  return Buffer.concat([header, image]);
}

void main();
