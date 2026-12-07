import { Sparkles } from "lucide-react";
import type { Metadata } from "next";
import { CtaBand } from "@/components/sections/CtaBand";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ServiceCard } from "@/components/ui/ServiceCard";
import { SITE } from "@/lib/constants";
import { getServices } from "@/lib/queries";
import { serviceIcon } from "@/lib/service-icons";

export const metadata: Metadata = {
  title: "Eye Care Services in Meerut",
  description: `Eye care with ${SITE.name}: cataract, cornea, keratoconus, LASIK, retina, glaucoma and more. Book an appointment or call the clinic.`,
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <>
      <section
        aria-labelledby="services-title"
        className="bg-hero pt-3 pb-14 lg:pt-6 lg:pb-[88px]"
      >
        <Container>
          <Breadcrumb crumbs={[{ label: "Services", href: "/services" }]} />
          <SectionHeading
            as="h1"
            id="services-title"
            eyebrow="Specialities"
            eyebrowIcon={Sparkles}
            title="Eye Care Services"
            lead={SITE.blurb}
            className="mt-3 lg:mt-6"
          />
          <h2 className="sr-only">All services</h2>
          <ul className="grid grid-cols-2 gap-3 sm:gap-[18px] md:grid-cols-3 lg:gap-[22px] xl:grid-cols-5">
            {services.map((service) => (
              <li key={service.id}>
                <ServiceCard
                  icon={serviceIcon(service.icon)}
                  image={service.imageUrl}
                  title={service.title}
                  description={service.shortDescription}
                  href={`/services/${service.slug}`}
                />
              </li>
            ))}
          </ul>
        </Container>
      </section>
      <div className="pt-14 lg:pt-[88px]">
        <CtaBand />
      </div>
    </>
  );
}
