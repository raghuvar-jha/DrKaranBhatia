import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { AwardsSection } from "@/components/sections/AwardsSection";
import { BookingSection } from "@/components/sections/BookingSection";
import { ClinicsSection } from "@/components/sections/ClinicsSection";
import { CtaBand } from "@/components/sections/CtaBand";
import { FeatureStrip } from "@/components/sections/FeatureStrip";
import { Hero } from "@/components/sections/Hero";
import { MeetSurgeon } from "@/components/sections/MeetSurgeon";
import { ServicesGrid } from "@/components/sections/ServicesGrid";
import { Testimonials } from "@/components/sections/Testimonials";
import { SITE } from "@/lib/constants";
import { getAwards, getClinics, getServices } from "@/lib/queries";
import { homeJsonLd } from "@/lib/seo";

// Refreshed hourly: the queries set that with cacheLife("hours"). With Cache
// Components on, Next.js doesn't allow `export const revalidate`.

export async function generateMetadata(): Promise<Metadata> {
  const title = `Eye Surgeon in Meerut | ${SITE.name} – Cataract, Cornea & LASIK`;
  const description = `${SITE.blurb} Book an appointment or call the clinic.`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/" },
  };
}

export default async function HomePage() {
  const [clinics, services, awards] = await Promise.all([
    getClinics(),
    getServices(),
    getAwards(),
  ]);

  return (
    <>
      <JsonLd data={homeJsonLd({ clinics, services, awards })} />
      <Hero />
      <FeatureStrip />
      <BookingSection />
      <ServicesGrid />
      <MeetSurgeon />
      <Testimonials />
      <ClinicsSection />
      <AwardsSection />
      <CtaBand />
    </>
  );
}
