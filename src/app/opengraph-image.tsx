import { SITE } from "@/lib/constants";
import { OG_SIZE, ogImage } from "@/lib/og-image";

export const alt = `${SITE.name}, ${SITE.title}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    title: "Cataract & Cornea Eye Care",
    text: "Cataract, cornea, keratoconus and LASIK.",
  });
}
