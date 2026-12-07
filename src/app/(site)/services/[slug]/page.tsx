import { CalendarCheck, CircleCheck, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/motion/Reveal";
import { CtaBand } from "@/components/sections/CtaBand";
import { Section } from "@/components/sections/Section";
import { Accordion } from "@/components/ui/Accordion";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { ContentPlaceholder } from "@/components/ui/ContentPlaceholder";
import { IconTile } from "@/components/ui/IconTile";
import { Prose } from "@/components/ui/Prose";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ServiceCard } from "@/components/ui/ServiceCard";
import { bookHref, CITIES, CONTACT, SITE } from "@/lib/constants";
import { getServiceBySlug, getServices } from "@/lib/queries";
import { faqJsonLd, serviceJsonLd } from "@/lib/seo";
import { serviceIcon } from "@/lib/service-icons";
import { cn, telHref } from "@/lib/utils";

type Props = PageProps<"/services/[slug]">;

export async function generateStaticParams() {
  return (await getServices()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await getServiceBySlug((await params).slug);
  if (!service) return {};

  const { title, slug, shortDescription, seo } = service;
  const pageTitle = seo?.title ?? `${title} in Meerut`;
  const description =
    seo?.description ??
    `${shortDescription} Book an appointment with ${SITE.name}.`;

  return {
    title: pageTitle,
    description,
    alternates: { canonical: `/services/${slug}` },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: SITE.name,
      url: `/services/${slug}`,
      title: pageTitle,
      description,
    },
  };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const [service, services] = await Promise.all([
    getServiceBySlug(slug),
    getServices(),
  ]);
  if (!service) notFound();

  const { title, symptoms, treatments, procedureSteps, faqs } = service;
  const book = bookHref(slug);

  // The ones that come next in the list, starting over at its end.
  const index = services.findIndex((other) => other.slug === slug);
  const related = [...services.slice(index + 1), ...services.slice(0, index)];

  // TODO(content): services have no overview, symptoms, treatment descriptions,
  // steps, recovery or FAQs yet. Each shows a placeholder until the doctor
  // approves the text.
  return (
    <>
      <JsonLd data={serviceJsonLd(service)} />
      {faqs.length > 0 && <JsonLd data={faqJsonLd(faqs)} />}

      <section
        aria-labelledby="service-title"
        className="bg-hero pt-3 pb-12 lg:pt-6 lg:pb-16"
      >
        <Container>
          <Breadcrumb
            crumbs={[
              { label: "Services", href: "/services" },
              { label: title, href: `/services/${slug}` },
            ]}
          />
          <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-center md:justify-between lg:mt-8">
            <div>
              <IconTile
                icon={serviceIcon(service.icon)}
                tone="white"
                size="xl"
                className={cn(service.imageUrl && "max-md:hidden")}
              />
              <h1
                id="service-title"
                className="text-h2 md:mt-4 lg:text-[2.75rem]"
              >
                {title}
              </h1>
              <p className="mt-3 max-w-[34rem] text-lead text-ink/80">
                {service.heroDescription ?? service.shortDescription}
              </p>
              <div
                data-hero-cta
                className="mt-6 flex flex-col gap-3 sm:flex-row"
              >
                <Button href={book} icon={CalendarCheck}>
                  Book Appointment
                </Button>
                <Button
                  variant="outline"
                  href={telHref(CONTACT.phone)}
                  icon={Phone}
                >
                  Call Now
                </Button>
              </div>
            </div>
            {service.imageUrl && (
              // Decorative: the heading says what it is.
              <Image
                src={service.imageUrl}
                alt=""
                width={256}
                height={256}
                preload
                className="size-40 shrink-0 self-center rounded-full border-8 border-white bg-primary-50 object-cover shadow-float max-md:order-first md:size-52 lg:mr-12 lg:size-64"
              />
            )}
          </div>
        </Container>
      </section>

      <Section aria-label={`About ${title}`}>
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-12 lg:space-y-16">
            <Block title="Overview">
              {service.overview ? (
                <Prose>{service.overview}</Prose>
              ) : (
                <ContentPlaceholder what="An overview" />
              )}
            </Block>

            <Block title="Symptoms">
              {symptoms.length > 0 ? (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {symptoms.map((symptom) => (
                    <li key={symptom} className="flex gap-2.5">
                      <CircleCheck
                        aria-hidden
                        className="mt-0.5 size-5 shrink-0 text-primary-500"
                      />
                      {symptom}
                    </li>
                  ))}
                </ul>
              ) : (
                <ContentPlaceholder what="A list of symptoms" />
              )}
            </Block>

            <Block title="Treatment options">
              {treatments.length > 0 ? (
                <ul className="grid gap-3 sm:grid-cols-2 lg:gap-4">
                  {treatments.map(({ name, description }) => (
                    <Card as="li" key={name} className="p-5">
                      <h3>{name}</h3>
                      <p className="mt-1.5 text-small text-muted">
                        {description ?? "Ask us if this is right for you."}
                      </p>
                    </Card>
                  ))}
                </ul>
              ) : (
                <ContentPlaceholder what="Treatment options" />
              )}
            </Block>

            <Block title="What to expect">
              {procedureSteps.length > 0 ? (
                <ol>
                  {procedureSteps.map((step, index) => (
                    <li
                      key={step.title}
                      className="relative flex gap-4 pb-7 not-last:before:absolute not-last:before:top-10 not-last:before:bottom-0 not-last:before:left-5 not-last:before:w-px not-last:before:bg-primary-200 last:pb-0"
                    >
                      <span
                        aria-hidden
                        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-100 font-heading font-bold text-primary-700"
                      >
                        {index + 1}
                      </span>
                      <div className="pt-1.5">
                        <h3>{step.title}</h3>
                        <p className="mt-1">{step.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <ContentPlaceholder what="What happens before, during and after your visit" />
              )}
            </Block>

            <Block title="Recovery">
              {service.recovery ? (
                <Prose>{service.recovery}</Prose>
              ) : (
                <ContentPlaceholder what="Recovery information" />
              )}
            </Block>

            <Block title="Frequently asked questions">
              {faqs.length > 0 ? (
                <Accordion items={faqs} />
              ) : (
                <ContentPlaceholder what="Answers to common questions" />
              )}
            </Block>
          </div>

          {/* Phones have the bar at the bottom instead. */}
          <Card
            as="aside"
            aria-label="Book a visit"
            className="hidden p-6 lg:sticky lg:top-28 lg:block"
          >
            <p className="font-heading text-h3 text-navy-900">Book a visit</p>
            <p className="mt-1.5 text-small text-muted">
              Request a time, and our team will call to confirm.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Button href={book} icon={CalendarCheck}>
                Book Appointment
              </Button>
              <Button
                variant="outline"
                href={telHref(CONTACT.phone)}
                icon={Phone}
              >
                {CONTACT.phone}
              </Button>
            </div>
            <p className="mt-5 flex gap-2 border-t border-line pt-4 text-small text-muted">
              <MapPin
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-primary-500"
              />
              Clinics in {CITIES.join(", ")}
            </p>
          </Card>
        </div>
      </Section>

      <Section aria-labelledby="related-title" className="bg-canvas">
        <SectionHeading
          id="related-title"
          title="Related services"
          action={{ href: "/services", label: "View all services" }}
        />
        <Reveal
          as="ul"
          stagger
          className="grid grid-cols-2 gap-3 sm:gap-[18px] md:grid-cols-3 lg:gap-[22px]"
        >
          {related.slice(0, 3).map((other) => (
            <li key={other.id} className="max-md:odd:last:col-span-2">
              <ServiceCard
                icon={serviceIcon(other.icon)}
                image={other.imageUrl}
                title={other.title}
                description={other.shortDescription}
                href={`/services/${other.slug}`}
              />
            </li>
          ))}
        </Reveal>
      </Section>

      <div className="bg-canvas">
        <CtaBand bookHref={book} />
      </div>
    </>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 text-[1.5rem] lg:mb-5 lg:text-[1.75rem]">{title}</h2>
      {children}
    </section>
  );
}
