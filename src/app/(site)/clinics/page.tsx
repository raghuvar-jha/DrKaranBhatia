import { CalendarCheck, MapPin, Navigation, Phone } from "lucide-react";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { JumpLinks } from "@/components/ui/JumpLinks";
import { scheduleRows } from "@/lib/clinic-schedule";
import { clinicBookHref, SITE } from "@/lib/constants";
import { directionsHref, mapEmbedSrc } from "@/lib/maps";
import { getClinics } from "@/lib/queries";
import { clinicsJsonLd } from "@/lib/seo";
import { telHref } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Eye Clinics in Meerut, Lucknow & Gorakhpur",
  description: `Addresses, timings, maps and phone numbers of the clinics where you can see ${SITE.name}.`,
  alternates: { canonical: "/clinics" },
};

export default async function ClinicsPage() {
  const clinics = await getClinics();

  // TODO(content): Google Maps links. Until then maps and directions search for
  // the address, which may not land on the exact building.
  return (
    <>
      <JsonLd data={clinicsJsonLd(clinics)} />
      <PageHero
        label="Clinics"
        href="/clinics"
        eyebrow="Visit us"
        icon={MapPin}
        title="Our Clinics"
        lead="Lucknow and Gorakhpur visits are monthly, so please call to confirm the date."
      >
        <JumpLinks
          label="Clinics on this page"
          links={clinics.map(({ slug, city, name }) => ({
            href: `#${slug}`,
            label: `${city} · ${name}`,
          }))}
        />
      </PageHero>

      <Section aria-label="All clinics">
        <div className="space-y-6 lg:space-y-8">
          {clinics.map((clinic) => (
            <Card
              as="article"
              key={clinic.id}
              id={clinic.slug}
              aria-labelledby={`${clinic.slug}-name`}
              className="grid overflow-hidden md:grid-cols-2"
            >
              <div className="p-5 lg:p-8">
                <p className="text-pill text-primary-700">
                  {clinic.city}
                  {clinic.isPrimary && " · Main clinic"}
                </p>
                <h2
                  id={`${clinic.slug}-name`}
                  className="mt-1 text-[1.375rem] lg:text-[1.625rem]"
                >
                  {clinic.name}
                </h2>
                <address className="mt-2 flex gap-2 text-muted not-italic">
                  <MapPin
                    aria-hidden
                    className="mt-0.5 size-5 shrink-0 text-primary-500"
                  />
                  {clinic.address}
                </address>
                <dl className="mt-5 space-y-3 rounded-md bg-canvas p-4">
                  {scheduleRows(clinic).map(({ label, value }) => (
                    <div key={label}>
                      <dt className="text-small font-semibold text-muted">
                        {label}
                      </dt>
                      <dd className="font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>
                <ul className="mt-3 flex flex-wrap gap-x-6">
                  {clinic.phones.map((phone) => (
                    <li key={phone}>
                      <a
                        href={telHref(phone)}
                        className="flex min-h-12 items-center gap-2 font-semibold text-primary-700 hover:underline"
                      >
                        <Phone aria-hidden className="size-4" />
                        {phone}
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  <Button
                    href={clinicBookHref(clinic.slug)}
                    icon={CalendarCheck}
                    className="col-span-2"
                  >
                    Book <span className="sr-only">at {clinic.name}</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    icon={Phone}
                    href={telHref(clinic.phones[0]!)}
                  >
                    Call <span className="sr-only">{clinic.name}</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    icon={Navigation}
                    href={directionsHref(clinic)}
                  >
                    Directions{" "}
                    <span className="sr-only">
                      to {clinic.name} (opens in a new tab)
                    </span>
                  </Button>
                </div>
              </div>
              <iframe
                src={mapEmbedSrc(clinic)}
                title={`Map of ${clinic.name}, ${clinic.city}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-64 w-full bg-primary-50 md:h-full md:min-h-96"
              />
            </Card>
          ))}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
