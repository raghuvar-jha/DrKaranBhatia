import { Quote, Star } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Card } from "./Card";

export type TestimonialCardProps = {
  name: string;
  quote: string;
  rating: number;
  treatment?: string;
  city?: string;
  /** Landscape picture, 4:3. Initials are shown without one. */
  photo?: string;
  className?: string;
};

export function TestimonialCard({
  name,
  quote,
  rating,
  treatment,
  city,
  photo,
  className,
}: TestimonialCardProps) {
  return (
    <Card
      as="figure"
      interactive
      className={cn("flex h-full flex-col overflow-hidden", className)}
    >
      <div className="relative">
        <div className="relative isolate flex aspect-4/3 items-center justify-center overflow-hidden bg-linear-160 from-primary-50 via-primary-100 to-primary-200">
          {photo ? (
            <Image
              src={photo}
              alt={`${name} with Dr. Karan Bhatia`}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 85vw"
              className="object-cover"
            />
          ) : (
            <Initials name={name} />
          )}
          {treatment && (
            <span className="absolute bottom-3 left-3 max-w-[75%] rounded-full bg-white/95 px-3 py-1 text-pill text-primary-700 shadow-card">
              {treatment}
            </span>
          )}
        </div>
        <span
          aria-hidden
          className="absolute right-5 -bottom-6 flex size-12 items-center justify-center rounded-full border-4 border-white bg-primary-500 text-white lg:right-6"
        >
          <Quote className="size-5 fill-current" />
        </span>
      </div>

      <div className="flex grow flex-col p-5 lg:p-6">
        <div
          role="img"
          aria-label={`Rated ${rating} out of 5`}
          className="flex h-6 items-center gap-1"
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              aria-hidden
              className={cn(
                "size-4 fill-current",
                star <= rating ? "text-star" : "text-line",
              )}
            />
          ))}
        </div>
        <blockquote className="mt-3 mb-5">
          <p>{quote}</p>
        </blockquote>
        <figcaption className="mt-auto border-t border-line pt-4">
          <span className="block font-heading font-bold text-navy-900">
            {name}
          </span>
          {city && <span className="block text-small text-muted">{city}</span>}
        </figcaption>
      </div>
    </Card>
  );
}

function Initials({ name }: { name: string }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

  return (
    <>
      <svg
        aria-hidden
        viewBox="0 0 400 300"
        className="absolute inset-0 -z-10 size-full fill-none stroke-white/70"
      >
        <circle cx="200" cy="150" r="80" className="fill-white/50" />
        <circle cx="200" cy="150" r="115" />
        <circle cx="200" cy="150" r="160" />
      </svg>
      <span aria-hidden className="font-heading text-h2 text-primary-700">
        {initials}
      </span>
    </>
  );
}
