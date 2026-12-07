import { MapPin, Navigation, Phone } from "lucide-react";
import { directionsHref } from "@/lib/maps";
import { cn, telHref } from "@/lib/utils";
import { Button } from "./Button";
import { Card } from "./Card";

export type ClinicCardProps = {
  name: string;
  city: string;
  address: string;
  /** Rows of the schedule box, e.g. { label: "Mon · Wed · Fri", value: "10:30 AM–2:00 PM" }. */
  schedule: { label: string; value: string }[];
  phone: string;
  /** Google Maps link. Falls back to a Maps search for the name and address. */
  mapUrl?: string;
  isPrimary?: boolean;
  className?: string;
};

export function ClinicCard({
  name,
  city,
  address,
  schedule,
  phone,
  mapUrl,
  isPrimary = false,
  className,
}: ClinicCardProps) {
  const directions = directionsHref({ name, city, address, mapUrl });

  return (
    <Card
      as="article"
      interactive
      className={cn(
        "flex h-full flex-col p-5 lg:p-6",
        isPrimary &&
          "border-primary-200 bg-linear-to-b from-white to-primary-50/60",
        className,
      )}
    >
      <p className="text-xs font-bold tracking-[0.06em] text-primary-600 uppercase lg:text-[11.5px]">
        {city}
        {isPrimary && " · Main clinic"}
      </p>
      <h3 className="mt-3 leading-[1.28]">{name}</h3>
      {/* Two lines reserved so the schedule boxes line up across cards. */}
      <p className="mt-1.5 flex min-h-10 gap-2 text-small leading-5 text-muted">
        <MapPin
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-primary-500"
        />
        {address}
      </p>
      <dl className="mt-5 mb-5 space-y-[7px] rounded-md bg-canvas p-3.5 lg:mt-8 lg:mb-5">
        {schedule.map((row) => (
          <div key={row.label}>
            <dt className="text-xs leading-[19px] font-semibold tracking-[0.04em] text-muted uppercase">
              {row.label}
            </dt>
            <dd className="text-[13px] leading-5 font-medium text-ink">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto grid grid-cols-2 gap-2">
        <Button size="sm" icon={Phone} href={telHref(phone)}>
          Call <span className="sr-only">{name}</span>
        </Button>
        <Button size="sm" variant="outline" icon={Navigation} href={directions}>
          Directions{" "}
          <span className="sr-only">to {name} (opens in a new tab)</span>
        </Button>
      </div>
    </Card>
  );
}
