import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BRAND } from "./brand";
import { CITIES, CONTACT, SITE } from "./constants";

export const OG_SIZE = { width: 1200, height: 630 };

/** The picture that comes with a shared link. `picture` is a file in src/assets/og. */
export async function ogImage({
  title,
  text,
  picture,
}: {
  title: string;
  text: string;
  picture?: string;
}) {
  const image = (picture && (await load(picture))) ?? (await load("eye"));

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 72px",
        color: BRAND.white,
        backgroundImage: `linear-gradient(120deg, ${BRAND.navy}, ${BRAND.tealDark} 70%, ${BRAND.teal})`,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", width: 640 }}>
        <div style={{ fontSize: 28, color: BRAND.tealPale }}>
          {`${SITE.name} · ${SITE.title}`}
        </div>
        <div
          style={{
            marginTop: 20,
            fontSize: title.length > 20 ? 64 : 76,
            fontWeight: 700,
            lineHeight: 1.1,
          }}
        >
          {title}
        </div>
        <div style={{ marginTop: 24, fontSize: 30, lineHeight: 1.4 }}>
          {text}
        </div>
        <div
          style={{
            marginTop: 40,
            fontSize: 26,
            whiteSpace: "nowrap",
            color: BRAND.tealPale,
          }}
        >
          {`${CITIES.join(" · ")}  |  ${CONTACT.phone}`}
        </div>
      </div>
      {image && (
        <div
          style={{
            display: "flex",
            width: 372,
            height: 372,
            borderRadius: 372,
            padding: 12,
            backgroundColor: BRAND.white,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img
            src={image}
            width={348}
            height={348}
            style={{ borderRadius: 348, backgroundColor: BRAND.tealPale }}
          />
        </div>
      )}
    </div>,
    OG_SIZE,
  );
}

async function load(name: string) {
  if (!/^[a-z0-9-]+$/.test(name)) return undefined;
  try {
    const file = join(process.cwd(), "src/assets/og", `${name}.png`);
    return `data:image/png;base64,${await readFile(file, "base64")}`;
  } catch {
    return undefined;
  }
}
