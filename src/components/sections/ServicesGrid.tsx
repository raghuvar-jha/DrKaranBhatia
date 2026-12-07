import { ArrowRight, Sparkles } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ServiceCard } from "@/components/ui/ServiceCard";
import { getFeaturedServices } from "@/lib/queries";
import { serviceIcon } from "@/lib/service-icons";
import { Section } from "./Section";

export async function ServicesGrid() {
  const services = await getFeaturedServices();
  if (services.length === 0) return null;

  return (
    <Section aria-labelledby="services-title">
      <Reveal>
        <SectionHeading
          id="services-title"
          eyebrow="Specialities"
          eyebrowIcon={Sparkles}
          title="Our Services"
          action={{ href: "/services", label: "View all services" }}
        />
      </Reveal>
      <Reveal
        as="ul"
        stagger
        className="grid grid-cols-2 gap-3 sm:gap-[18px] md:grid-cols-3 lg:gap-[22px]"
      >
        {services.map((service) => (
          <li
            key={service.id}
            // No gap at the end of two columns.
            className="max-md:odd:last:col-span-2"
          >
            <ServiceCard
              icon={serviceIcon(service.icon)}
              image={service.imageUrl}
              title={service.title}
              description={service.shortDescription}
              href={`/services/${service.slug}`}
            />
          </li>
        ))}
      </Reveal>
      <Button
        variant="outline"
        href="/services"
        trailingIcon={ArrowRight}
        className="mt-6 w-full md:hidden"
      >
        View all services
      </Button>
    </Section>
  );
}
