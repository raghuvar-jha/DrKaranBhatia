"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Building2,
  Calendar,
  Clock,
  Mail,
  MessageSquare,
  Phone,
  Stethoscope,
  User,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useForm, useWatch, type DefaultValues } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { track } from "@/lib/analytics";
import { openDays } from "@/lib/clinic-schedule";
import { CONTACT } from "@/lib/constants";
import { telHref } from "@/lib/utils";
import {
  appointmentSchemaFor,
  bookingWindow,
  HONEYPOT,
  isClinicOpenOn,
  todayInIndia,
  type AppointmentFormValues,
  type AppointmentInput,
} from "@/lib/validators";
import { BookingReceived } from "./BookingReceived";
import { Honeypot } from "./Honeypot";
import { nextOpenDates } from "./booking-dates";
import { SOURCES, type AppointmentFormProps } from "./booking";

const slots = [
  { value: "morning", label: "Morning" },
  { value: "afternoon", label: "Afternoon" },
];

const FAILED = `Something went wrong. Please call ${CONTACT.phone}.`;
const noSubscription = () => () => {};

export function AppointmentForm({
  variant,
  options,
  clinic: initialClinic,
  service: initialService,
  onDone,
}: AppointmentFormProps) {
  const isPanel = variant === "panel";
  const { clinics, services } = options;
  const known = (list: { slug: string }[], slug = "") =>
    list.some((item) => item.slug === slug) ? slug : "";

  // Only in the browser: prerendered HTML would hold the date of the build.
  const today = useSyncExternalStore(noSubscription, todayInIndia, () => "");
  const { min, max } = today ? bookingWindow(new Date(today)) : {};

  const resolver = useMemo(
    () => zodResolver(appointmentSchemaFor(clinics)),
    [clinics],
  );
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentFormValues, unknown, AppointmentInput>({
    resolver,
    mode: "onTouched",
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      clinic: known(clinics, initialClinic),
      service: known(services, initialService),
      preferredDate: "",
      preferredSlot: "",
      message: "",
      consent: false,
      source: SOURCES[variant],
    } as unknown as DefaultValues<AppointmentFormValues>,
  });

  const [failure, setFailure] = useState("");
  const [received, setReceived] = useState<{ phone: string; call: string }>();

  const [clinicSlug, date] = useWatch({
    control,
    name: ["clinic", "preferredDate"],
  });
  const clinic = clinics.find(({ slug }) => slug === clinicSlug);
  const isMonthly = clinic?.schedule.length === 0;
  const isClosed =
    clinic && date && !isMonthly && !isClinicOpenOn(date, clinic.schedule);
  const suggestions =
    clinic && !isMonthly && today
      ? nextOpenDates(today, clinic.schedule, 3)
      : [];

  // Calendars can't grey out weekdays, so say so as soon as a closed one is chosen.
  const dateError = isClosed
    ? `Closed that day. Open ${openDays(clinic.schedule)}.`
    : errors.preferredDate?.message;

  async function submit(
    values: AppointmentInput,
    event?: React.BaseSyntheticEvent,
  ) {
    setFailure("");
    const form = event?.target as HTMLFormElement;
    const trap = form.elements.namedItem(HONEYPOT) as HTMLInputElement;

    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          utm: readUtm(),
          [HONEYPOT]: trap.value,
        }),
      });
      const result: {
        errors?: Record<string, string>;
        message?: string;
      } = await response.json();

      if (response.ok) {
        track("appointment_submit", {
          clinic: values.clinic,
          service: values.service ?? "not-sure",
          form: variant,
        });
        setReceived({
          phone: values.phone,
          call: clinic?.phone ?? CONTACT.phone,
        });
        return;
      }

      const fields = Object.entries(result.errors ?? {}).filter(
        ([field]) => field in values,
      );
      for (const [field, message] of fields) {
        setError(field as keyof AppointmentFormValues, { message });
      }
      if (fields.length === 0) setFailure(result.message ?? FAILED);
    } catch {
      setFailure(
        `We couldn't send your request. Check your connection, or call ${CONTACT.phone}.`,
      );
    }
  }

  if (received) {
    return <BookingReceived {...received} onDone={onDone} />;
  }

  const extraFields = (
    <>
      <Input
        {...register("email")}
        className="col-span-2"
        label="Email (optional)"
        hideLabel={isPanel}
        placeholder={isPanel ? "Email (optional)" : undefined}
        icon={Mail}
        type="email"
        inputMode="email"
        autoComplete="email"
        error={errors.email?.message}
      />
      <Textarea
        {...register("message")}
        className="col-span-2"
        label="Message (optional)"
        hideLabel={isPanel}
        placeholder={isPanel ? "Message (optional)" : undefined}
        icon={MessageSquare}
        rows={isPanel ? 2 : 3}
        maxLength={500}
        error={errors.message?.message}
      />
    </>
  );

  return (
    <form
      // POST, so that sending it before the script loads can't put personal
      // details in the address bar.
      method="post"
      action="/api/appointments"
      noValidate
      onSubmit={handleSubmit(submit)}
      className={
        isPanel ? "grid grid-cols-2 gap-2.5" : "grid grid-cols-2 gap-4"
      }
    >
      <Input
        {...register("name")}
        className="col-span-2"
        label="Full name"
        hideLabel={isPanel}
        placeholder={isPanel ? "Full name" : undefined}
        icon={User}
        autoComplete="name"
        required
        error={errors.name?.message}
      />
      <Input
        {...register("phone")}
        className="col-span-2"
        label="Mobile number"
        hideLabel={isPanel}
        placeholder={isPanel ? "Mobile number" : undefined}
        icon={Phone}
        type="tel"
        inputMode="numeric"
        autoComplete="tel"
        required
        error={errors.phone?.message}
      />
      <Select
        {...register("clinic", { deps: "preferredDate" })}
        className="col-span-2"
        label="Clinic"
        hideLabel={isPanel}
        icon={Building2}
        placeholder="Select clinic"
        options={clinics.map(({ slug, label }) => ({ value: slug, label }))}
        required
        error={errors.clinic?.message}
      />
      <Select
        {...register("service")}
        className="col-span-2"
        label="Treatment or concern"
        hideLabel={isPanel}
        icon={Stethoscope}
        placeholder="Not sure / General check-up"
        options={services.map(({ slug, label }) => ({ value: slug, label }))}
        error={errors.service?.message}
      />
      <Input
        {...register("preferredDate")}
        // Date and time need the full width on the narrowest phones.
        className={isPanel ? undefined : "col-span-2 min-[26rem]:col-span-1"}
        label="Preferred date"
        hideLabel={isPanel}
        icon={Calendar}
        type="date"
        min={min}
        max={max}
        required
        error={dateError}
      />
      <Select
        {...register("preferredSlot")}
        className={isPanel ? undefined : "col-span-2 min-[26rem]:col-span-1"}
        label="Preferred time"
        hideLabel={isPanel}
        icon={Clock}
        placeholder="Any time"
        options={slots}
      />

      {isMonthly && (
        <p
          role="status"
          className="col-span-2 rounded-sm bg-primary-50 px-3.5 py-2.5 text-small text-primary-700"
        >
          Visits once a month — our team will call you with the next date.{" "}
          <a
            href={telHref(clinic.phone)}
            className="inline-block font-semibold underline"
          >
            Call to confirm
          </a>
        </p>
      )}
      {!isPanel && suggestions.length > 0 && (
        <div className="col-span-2 -mt-1">
          <p className="text-small text-muted">
            Open {openDays(clinic!.schedule)}. Next dates:
          </p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {suggestions.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={date === value}
                onClick={() =>
                  setValue("preferredDate", value, {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
                className="min-h-12 rounded-full border border-line bg-white px-4 text-small font-medium text-navy-900 hover:border-primary-500 aria-pressed:border-primary-600 aria-pressed:bg-primary-50 aria-pressed:text-primary-700"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {!isPanel && extraFields}

      {isPanel && (
        <details
          className="group col-span-2"
          open={Boolean(errors.email || errors.message) || undefined}
        >
          <summary className="cursor-pointer text-[12.5px] font-medium text-primary-600">
            Add email or message (optional)
          </summary>
          <div className="mt-2 grid grid-cols-2 gap-2.5">{extraFields}</div>
        </details>
      )}

      <Honeypot />

      <Checkbox
        {...register("consent")}
        className="col-span-2"
        required
        error={errors.consent?.message}
        label={
          <>
            I agree to be contacted about my appointment, as described in the{" "}
            <Link
              href="/privacy-policy"
              target="_blank"
              className="text-primary-600 underline"
            >
              Privacy Policy
            </Link>
            .
          </>
        }
      />

      {failure && (
        <p role="alert" className="col-span-2 text-small text-danger">
          {failure}{" "}
          <a
            href={telHref(CONTACT.phone)}
            className="inline-block font-semibold underline"
          >
            Call now
          </a>
        </p>
      )}

      <Button
        type="submit"
        disabled={isSubmitting}
        trailingIcon={ArrowRight}
        className="col-span-2"
      >
        {isSubmitting ? "Sending…" : "Request Appointment"}
      </Button>
    </form>
  );
}

function readUtm() {
  const params = new URLSearchParams(window.location.search);
  const read = (name: string) =>
    params.get(`utm_${name}`)?.slice(0, 100) || undefined;
  return {
    source: read("source"),
    medium: read("medium"),
    campaign: read("campaign"),
  };
}
