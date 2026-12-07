import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Pill } from "./Pill";
import { TextLink } from "./TextLink";

type SectionHeadingProps = {
  eyebrow?: string;
  eyebrowIcon?: LucideIcon;
  title: ReactNode;
  lead?: ReactNode;
  /**
   * "View all" link, shown on the right from `md` up. On mobile it belongs
   * below the cards, so the section renders its own there.
   */
  action?: { href: string; label: string };
  as?: "h1" | "h2";
  /** Id for the heading, so a section can use it in `aria-labelledby`. */
  id?: string;
  className?: string;
};

export function SectionHeading({
  eyebrow,
  eyebrowIcon,
  title,
  lead,
  action,
  as: Heading = "h2",
  id,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "mb-6 flex items-end justify-between gap-8 md:mb-9",
        className,
      )}
    >
      <div>
        {eyebrow && <Pill icon={eyebrowIcon}>{eyebrow}</Pill>}
        <Heading id={id} className={cn("text-h2", eyebrow && "mt-3 lg:mt-3.5")}>
          {title}
        </Heading>
        {lead && <p className="mt-1.5 max-w-[560px] text-muted">{lead}</p>}
      </div>
      {action && (
        <TextLink href={action.href} className="hidden shrink-0 md:inline-flex">
          {action.label}
        </TextLink>
      )}
    </div>
  );
}
