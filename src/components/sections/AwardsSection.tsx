import { Award } from "lucide-react";
import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { AwardCard, AwardLogosCard } from "@/components/ui/AwardCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TextLink } from "@/components/ui/TextLink";
import { getAwards } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { Section } from "./Section";

// TODO(content): the doctor's role in each ("Member", "Awardee"), to show below.
const organisations = [{ name: "ACOIN" }, { name: "AIOS" }, { name: "IJO" }];

const moments = [
  {
    src: "/images/awards/acoin-plaque.webp",
    alt: "Receiving the ACOIN plaque on stage in Kolkata",
  },
  {
    src: "/images/awards/acoin-certificate.webp",
    alt: "Receiving the ACOIN certificate on stage in Kolkata",
  },
];

type Awards = Awaited<ReturnType<typeof getAwards>>;

export async function AwardsSection() {
  const awards = (await getAwards()).slice(0, 3);
  if (awards.length === 0) return null;

  return (
    <Section aria-labelledby="awards-title" className="lg:pb-[70px]">
      <Reveal>
        <SectionHeading
          id="awards-title"
          eyebrow="Honours"
          eyebrowIcon={Award}
          title="Awards & Recognition"
          action={{ href: "/awards", label: "View all awards" }}
        />
      </Reveal>
      <AwardsGrid awards={awards} />
      <TextLink href="/awards" className="mt-3 md:hidden">
        View all awards
      </TextLink>
    </Section>
  );
}

export function AwardsGrid({ awards }: { awards: Awards }) {
  return (
    <>
      <Reveal
        as="ul"
        stagger
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr] lg:gap-[22px]"
      >
        {awards.map((award, index) => (
          <li
            key={award.id}
            className={cn(
              index === 0 && "md:max-lg:col-span-2",
              index === 0 && awards.length > 2 && "lg:row-span-2",
            )}
          >
            <AwardCard
              title={award.title}
              organisation={award.organisation}
              year={award.year}
              description={award.description}
              image={award.imageUrl}
              featured={index === 0}
            />
          </li>
        ))}
      </Reveal>
      <Reveal
        stagger
        className="mt-4 grid grid-cols-2 gap-4 lg:mt-[22px] lg:grid-cols-[1fr_1fr_1.4fr] lg:gap-[22px]"
      >
        {moments.map(({ src, alt }) => (
          <div
            key={src}
            className="relative aspect-4/3 overflow-hidden rounded-lg shadow-card"
          >
            <Image
              src={src}
              alt={alt}
              fill
              sizes="(min-width: 1024px) 30vw, 50vw"
              className="object-cover"
            />
          </div>
        ))}
        <AwardLogosCard
          logos={organisations}
          className="col-span-2 lg:col-span-1"
        />
      </Reveal>
    </>
  );
}
