import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { BRAND } from "@/lib/brand";
import { SITE } from "@/lib/constants";
import { SITE_URL } from "@/lib/seo";
import { cn } from "@/lib/utils";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE.name}, ${SITE.title}`,
    template: `%s | ${SITE.name}, Eye Surgeon`,
  },
  // Each page's own title and description are filled in.
  openGraph: { type: "website", locale: "en_IN", siteName: SITE.name },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  // Lets fixed bars read the safe-area insets on notched phones.
  viewportFit: "cover",
  themeColor: BRAND.teal,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={cn(inter.variable, jakarta.variable)}>
      <body>{children}</body>
    </html>
  );
}
