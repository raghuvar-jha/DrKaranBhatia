import { BadgeCheck, GraduationCap, HeartPulse, Users } from "lucide-react";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/motion/Reveal";
import { CtaBand } from "@/components/sections/CtaBand";
import { getStats, Portrait } from "@/components/sections/MeetSurgeon";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { Card } from "@/components/ui/Card";
import { ContentPlaceholder } from "@/components/ui/ContentPlaceholder";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StatsCard } from "@/components/ui/StatsCard";
import { TextLink } from "@/components/ui/TextLink";
import profile from "@/data/profile.json";
import { SITE } from "@/lib/constants";
import { getAwards, getClinics, getServices } from "@/lib/queries";
import { homeJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "About the Doctor",
  description: `${SITE.name}, ${SITE.title.toLowerCase()} in Meerut: training, memberships and experience in cataract and cornea surgery.`,
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [clinics, services, awards, stats] = await Promise.all([
    getClinics(),
    getServices(),
    getAwards(),
    getStats(),
  ]);

  return (
    <>
      <JsonLd data={homeJsonLd({ clinics, services, awards })} />
      <PageHero
        label="About"
        href="/about"
        eyebrow={SITE.title}
        icon={HeartPulse}
        title={`About ${SITE.name}`}
        lead="Cataract and cornea surgeon, teacher, and committed to community eye care."
      />

      <Section aria-labelledby="bio-title">
        <div className="grid items-center gap-8 md:grid-cols-2 lg:gap-14">
          <Reveal className="mx-auto w-full max-w-[430px]">
            <Portrait />
          </Reveal>
          <div>
            <h2 id="bio-title">Cataract and cornea care</h2>
            <p className="mt-4 text-lead">
              {SITE.name} is a senior eye surgeon super-specialised in premium
              cataract surgery, corneal diseases and infections, and corneal
              transplantation.
            </p>
            <p className="mt-4">
              The practice also covers dry eye, keratoconus, secondary lens
              implants, LASIK, phakic lenses and glaucoma, across clinics in
              Meerut, Lucknow and Gorakhpur.
            </p>
            <TextLink href="/services" className="mt-2 lg:mt-4">
              See all services
            </TextLink>
            {stats.length > 0 && <StatsCard stats={stats} className="mt-6" />}
          </div>
        </div>
      </Section>

      {/* TODO(content): the doctor's own words on their approach to care. */}
      <Section aria-labelledby="approach-title" className="bg-canvas">
        <SectionHeading id="approach-title" title="Approach to care" />
        <ContentPlaceholder what={`A note from ${SITE.name}`} />
      </Section>

      {/* TODO(content): confirm with the client, and add the year of the MBBS. */}
      <Section aria-labelledby="training-title">
        <SectionHeading
          id="training-title"
          eyebrow="Qualifications"
          eyebrowIcon={GraduationCap}
          title="Education & Training"
        />
        <ol className="max-w-3xl border-l-2 border-primary-100 pl-6 lg:pl-8">
          {profile.training.map(({ years, title, place, detail }) => (
            <li
              key={title}
              className="relative pb-8 before:absolute before:top-1.5 before:-left-[calc(1.5rem+8px)] before:size-3.5 before:rounded-full before:border-3 before:border-white before:bg-primary-500 last:pb-0 lg:before:-left-[calc(2rem+8px)]"
            >
              {years && <p className="text-pill text-primary-700">{years}</p>}
              <h3>{title}</h3>
              <p className="mt-0.5">{place}</p>
              {detail && (
                <p className="mt-0.5 text-small text-muted">{detail}</p>
              )}
            </li>
          ))}
        </ol>
      </Section>

      <Section aria-labelledby="memberships-title" className="bg-canvas">
        <SectionHeading
          id="memberships-title"
          eyebrow="Professional bodies"
          eyebrowIcon={Users}
          title="Memberships"
          action={{ href: "/awards", label: "See awards" }}
        />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          {profile.memberships.map((name) => (
            <Card as="li" key={name} className="flex items-center gap-3 p-4">
              <BadgeCheck
                aria-hidden
                className="size-6 shrink-0 text-primary-500"
              />
              <span className="font-medium text-navy-900">{name}</span>
            </Card>
          ))}
        </ul>
        <TextLink href="/awards" className="mt-3 md:hidden">
          See awards
        </TextLink>
      </Section>
      <div className="bg-canvas">
        <CtaBand />
      </div>
    </>
  );
}
