import { Suspense } from "react";
import { Analytics } from "@/components/Analytics";
import { BookingSheet } from "@/components/forms/BookingSheet";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileCtaBar } from "@/components/layout/MobileCtaBar";
import { SkipLink } from "@/components/layout/SkipLink";
import { TopBar } from "@/components/layout/TopBar";
import { getBookingOptions } from "@/lib/queries";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const options = await getBookingOptions();

  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <TopBar />
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
      <Suspense>
        <MobileCtaBar />
        <BookingSheet options={options} />
      </Suspense>
      <Analytics />
    </div>
  );
}
