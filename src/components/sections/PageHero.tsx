import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

type PageHeroProps = {
  /** The page's name in the breadcrumb, and its path. */
  label: string;
  href: string;
  eyebrow?: string;
  icon?: LucideIcon;
  title: string;
  lead?: ReactNode;
  children?: ReactNode;
};

/** Top of an inner page. */
export function PageHero({
  label,
  href,
  eyebrow,
  icon,
  title,
  lead,
  children,
}: PageHeroProps) {
  return (
    <section
      aria-labelledby="page-title"
      className="bg-hero pt-3 pb-9 lg:pt-6 lg:pb-14"
    >
      <Container>
        <Breadcrumb crumbs={[{ label, href }]} />
        <SectionHeading
          as="h1"
          id="page-title"
          eyebrow={eyebrow}
          eyebrowIcon={icon}
          title={title}
          lead={lead}
          className="mt-3 mb-0 md:mb-0 lg:mt-6"
        />
        {children}
      </Container>
    </section>
  );
}
