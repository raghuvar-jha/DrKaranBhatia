import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Dev playground",
  robots: { index: false, follow: false },
};

/** Playgrounds are only for `next dev`; production builds serve a 404. */
export default function DevLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();

  return <main>{children}</main>;
}
