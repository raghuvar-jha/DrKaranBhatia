import { cn } from "@/lib/utils";
import type { BookingVariant } from "./booking";

/** Stands in for the form, at its size, while it loads. */
export function BookingSkeleton({ variant }: { variant: BookingVariant }) {
  const isPanel = variant === "panel";
  return (
    <div
      aria-hidden
      className={cn(
        "grid animate-pulse grid-cols-2 motion-reduce:animate-none",
        isPanel
          ? "min-h-[399px] content-start gap-2.5 *:h-[46px]"
          : "min-h-[891px] content-start gap-4 *:h-[74px] min-[26rem]:min-h-[791px]",
        "*:col-span-2 *:rounded-sm *:bg-primary-50",
      )}
    >
      {Array.from({ length: isPanel ? 6 : 8 }, (_, index) => (
        <div key={index} />
      ))}
    </div>
  );
}
