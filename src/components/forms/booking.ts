import type { BookingOptions } from "@/lib/queries";
import type { APPOINTMENT_SOURCES } from "@/lib/validators";

export type BookingVariant = "panel" | "section" | "sheet" | "page" | "contact";

export type AppointmentFormProps = {
  variant: BookingVariant;
  options: BookingOptions;
  /** Slugs chosen in advance. Unknown ones are ignored. */
  clinic?: string;
  service?: string;
  /** After "Done", where there's something to close. */
  onDone?: () => void;
};

export const SOURCES: Record<
  BookingVariant,
  (typeof APPOINTMENT_SOURCES)[number]
> = {
  panel: "hero-form",
  section: "home-section",
  sheet: "booking-sheet",
  page: "book-page",
  contact: "contact-page",
};
