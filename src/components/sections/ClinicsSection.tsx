import { MapPin } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { ClinicCard } from "@/components/ui/ClinicCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SnapCarousel } from "@/components/ui/SnapCarousel";
import { TextLink } from "@/components/ui/TextLink";
import { scheduleRows } from "@/lib/clinic-schedule";
import { getClinics } from "@/lib/queries";
import { Section } from "./Section";

export async function ClinicsSection() {
  const clinics = await getClinics();
  if (clinics.length === 0) return null;

  return (
    <Section aria-labelledby="clinics-title" className="bg-canvas">
      <Reveal>
        <SectionHeading
          id="clinics-title"
          eyebrow="Visit us"
          eyebrowIcon={MapPin}
          title="Our Clinics"
          lead="Choose the clinic nearest to you. Lucknow and Gorakhpur visits are monthly, so please call to confirm the date."
          action={{ href: "/clinics", label: "All clinic details" }}
        />
      </Reveal>
      <SnapCarousel className="lg:grid-cols-2 lg:gap-5 xl:grid-cols-4">
        {clinics.map((clinic) => (
          <ClinicCard
            key={clinic.id}
            name={clinic.name}
            city={clinic.city}
            address={clinic.address}
            schedule={scheduleRows(clinic)}
            phone={clinic.phones[0]!}
            mapUrl={clinic.mapUrl}
            isPrimary={clinic.isPrimary}
          />
        ))}
      </SnapCarousel>
      <TextLink href="/clinics" className="mt-3 md:hidden">
        All clinic details
      </TextLink>
    </Section>
  );
}
