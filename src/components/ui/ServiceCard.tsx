import { ArrowRight, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Card } from "./Card";
import { IconTile } from "./IconTile";

export type ServiceCardProps = {
  icon: LucideIcon;
  /** Square picture, shown in place of the icon. */
  image?: string;
  title: string;
  description: string;
  href: string;
};

/** The whole card is the link's click area. */
export function ServiceCard({
  icon,
  image,
  title,
  description,
  href,
}: ServiceCardProps) {
  return (
    <Card
      as="article"
      interactive
      className="relative flex h-full flex-col items-center p-4 text-center lg:p-6"
    >
      {image ? (
        // Decorative: the title says what it is.
        <Image
          src={image}
          alt=""
          width={128}
          height={128}
          className="size-24 rounded-full bg-primary-50 object-cover lg:size-32"
        />
      ) : (
        <IconTile icon={icon} />
      )}
      <h3 className="mt-4 leading-snug hyphens-auto lg:mt-5">{title}</h3>
      <p className="mt-1.5 mb-3 max-w-xs text-small leading-5 text-muted">
        {description}
      </p>
      <Link
        href={href}
        className="mt-auto inline-flex items-center gap-2 text-[14px] font-semibold text-primary-600 after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-primary-400"
      >
        <span>
          Learn more <span className="sr-only">about {title}</span>
        </span>
        <ArrowRight aria-hidden className="size-4" />
      </Link>
    </Card>
  );
}
