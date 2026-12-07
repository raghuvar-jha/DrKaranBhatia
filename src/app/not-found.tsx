import type { Metadata } from "next";
import { NotFoundMessage } from "@/components/sections/NotFoundMessage";
import SiteLayout from "./(site)/layout";

export const metadata: Metadata = { title: "Page not found" };

/** For addresses that match nothing, which get no layout but the root one. */
export default function NotFound() {
  return (
    <SiteLayout params={Promise.resolve({})}>
      <NotFoundMessage />
    </SiteLayout>
  );
}
