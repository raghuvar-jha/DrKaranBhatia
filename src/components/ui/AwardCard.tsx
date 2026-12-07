import { Award, Trophy } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Card } from "./Card";
import { IconTile } from "./IconTile";

export type AwardCardProps = {
  title: string;
  organisation?: string;
  year?: number;
  description?: string;
  /** Landscape photo of the award being received. */
  image?: string;
  /** Large and navy, for the main award. */
  featured?: boolean;
  className?: string;
};

export function AwardCard({
  title,
  organisation,
  year,
  description,
  image,
  featured = false,
  className,
}: AwardCardProps) {
  return (
    <Card
      as="article"
      interactive
      className={cn(
        "flex h-full flex-col overflow-hidden",
        featured && "border-navy-900 bg-navy-900",
        className,
      )}
    >
      {image && (
        <div
          className={cn(
            "relative",
            featured ? "aspect-3/2 grow" : "aspect-8/5 xl:aspect-2/1",
          )}
        >
          <Image
            src={image}
            alt={`${title} being presented`}
            fill
            sizes={
              featured
                ? "(min-width: 1024px) 58vw, 100vw"
                : "(min-width: 1024px) 42vw, (min-width: 768px) 50vw, 100vw"
            }
            className="object-cover"
          />
          {year && <YearBadge year={year} />}
        </div>
      )}
      <div
        className={cn(
          "flex gap-4 p-5",
          featured ? "lg:gap-5 lg:p-7" : "lg:px-6 lg:py-5",
        )}
      >
        <IconTile icon={featured ? Trophy : Award} tone="award" size="lg" />
        <div className="min-w-0">
          {organisation && (
            <p
              className={cn(
                "mb-1 text-pill",
                featured ? "text-star" : "text-primary-700",
              )}
            >
              {organisation}
            </p>
          )}
          <h3
            className={cn(
              "leading-[1.3]",
              featured && "text-white lg:text-[1.375rem]",
            )}
          >
            {title}
          </h3>
          {description && (
            <p
              className={cn(
                "mt-1.5 text-small",
                featured ? "text-white/80" : "text-muted",
              )}
            >
              {description}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

function YearBadge({ year }: { year: number }) {
  return (
    <span className="absolute top-4 left-4 rounded-full bg-award-bg px-3 py-1 text-pill text-navy-900 shadow-card">
      {year}
    </span>
  );
}

/** Navy companion card with organisation wordmarks. */
export function AwardLogosCard({
  logos,
  className,
}: {
  logos: { name: string; role?: string }[];
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "flex h-full flex-wrap items-center justify-around gap-x-6 gap-y-4 rounded-lg bg-navy-900 px-5 py-8 shadow-card",
        className,
      )}
    >
      {logos.map(({ name, role }) => (
        <li key={name}>
          <span className="block font-heading text-2xl leading-tight font-extrabold tracking-[0.04em] text-white/90">
            {name}
          </span>
          {role && (
            <span className="block text-xs tracking-[0.08em] text-white/60 uppercase">
              {role}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
