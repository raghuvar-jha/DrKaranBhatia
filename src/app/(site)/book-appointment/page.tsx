import type { Metadata } from "next";
import { CalendarCheck, Phone } from "lucide-react";
import { Suspense } from "react";
import { AppointmentForm } from "@/components/forms/AppointmentForm";
import { ContactButtons } from "@/components/forms/AppointmentPanel";
import { BookingSkeleton } from "@/components/forms/BookingSkeleton";
import { Section } from "@/components/sections/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { scheduleRows } from "@/lib/clinic-schedule";
import { BOOK_HREF } from "@/lib/constants";
import { getBookingOptions, getClinics } from "@/lib/queries";
import { telHref } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Book an Appointment",
  description:
    "Request an eye appointment in Meerut, Lucknow or Gorakhpur. Our team will call you to confirm.",
  alternates: { canonical: BOOK_HREF },
};

type Props = PageProps<"/book-appointment">;

export default function BookAppointmentPage({ searchParams }: Props) {
  return (
    <Section aria-labelledby="book-title" className="bg-hero lg:py-16">
      <SectionHeading
        as="h1"
        id="book-title"
        eyebrow="Appointments"
        eyebrowIcon={CalendarCheck}
        title="Book an Appointment"
        lead="Tell us when suits you, and our team will call to confirm."
      />
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="rounded-xl border border-line bg-white p-5 shadow-float md:p-8">
          <Suspense fallback={<BookingSkeleton variant="page" />}>
            <PrefilledForm searchParams={searchParams} />
          </Suspense>
          <ContactButtons />
        </div>
        <ClinicHours />
      </div>
    </Section>
  );
}

async function PrefilledForm({ searchParams }: Pick<Props, "searchParams">) {
  const [{ clinic, service }, options] = await Promise.all([
    searchParams,
    getBookingOptions(),
  ]);
  const one = (value?: string | string[]) =>
    typeof value === "string" ? value : undefined;

  return (
    <AppointmentForm
      // Start again if the choices in the URL change.
      key={`${one(clinic)} ${one(service)}`}
      variant="page"
      options={options}
      clinic={one(clinic)}
      service={one(service)}
    />
  );
}

async function ClinicHours() {
  const clinics = await getClinics();

  return (
    <aside aria-labelledby="hours-title">
      <h2 id="hours-title" className="text-h3">
        Clinic hours
      </h2>
      <ul className="mt-4 space-y-3">
        {clinics.map((clinic) => (
          <li
            key={clinic.id}
            className="rounded-lg border border-line bg-white p-4 shadow-card"
          >
            <p className="text-pill text-primary-700">{clinic.city}</p>
            <p className="mt-0.5 font-heading font-bold text-navy-900">
              {clinic.name}
            </p>
            <dl className="mt-2 space-y-1 text-small">
              {scheduleRows(clinic).map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <a
              href={telHref(clinic.phones[0]!)}
              className="mt-1 -mb-2 flex min-h-12 items-center gap-2 text-small font-semibold text-primary-600"
            >
              <Phone aria-hidden className="size-4" />
              {clinic.phones[0]}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
