import { CalendarCheck } from "lucide-react";
import { ContactButtons } from "@/components/forms/AppointmentPanel";
import { LazyAppointmentForm } from "@/components/forms/LazyAppointmentForm";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getBookingOptions } from "@/lib/queries";
import { Section } from "./Section";

/**
 * For tablets, which have no room for the form in the hero. Phones have the Book
 * buttons, which open it in a sheet.
 */
export async function BookingSection() {
  const options = await getBookingOptions();

  return (
    <Section
      id="book"
      aria-labelledby="book-title"
      className="hidden pb-0 md:block xl:hidden"
    >
      <div className="mx-auto max-w-xl">
        <SectionHeading
          id="book-title"
          eyebrow="Appointments"
          eyebrowIcon={CalendarCheck}
          title="Book an Appointment"
          lead="Request a visit — our team will call to confirm."
        />
        <div className="rounded-xl border border-line bg-white p-5 shadow-float">
          <LazyAppointmentForm variant="section" options={options} />
          <ContactButtons />
        </div>
      </div>
    </Section>
  );
}
