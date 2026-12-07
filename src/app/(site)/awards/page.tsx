import { Award } from "lucide-react";
import type { Metadata } from "next";
import { AwardsGrid } from "@/components/sections/AwardsSection";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { ContentPlaceholder } from "@/components/ui/ContentPlaceholder";
import { TextLink } from "@/components/ui/TextLink";
import { SITE } from "@/lib/constants";
import { getAwards } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Awards & Recognition",
  description: `Awards and professional recognition received by ${SITE.name}.`,
  alternates: { canonical: "/awards" },
};

export default async function AwardsPage() {
  const awards = await getAwards();

  // TODO(content): any more awards.
  return (
    <>
      <PageHero
        label="Awards"
        href="/awards"
        eyebrow="Honours"
        icon={Award}
        title="Awards & Recognition"
        lead="From national eye-care societies, for surgical technique and community eye care."
      />
      <Section aria-label="Awards">
        <h2 className="sr-only">All awards</h2>
        {awards.length > 0 ? (
          <AwardsGrid awards={awards} />
        ) : (
          <ContentPlaceholder what="Awards" />
        )}
        <TextLink href="/gallery" className="mt-4 lg:mt-8">
          See the photo gallery
        </TextLink>
      </Section>
      <CtaBand />
    </>
  );
}
