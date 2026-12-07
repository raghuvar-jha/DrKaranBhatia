import { z } from "zod";

/*
 * Zod schemas shared by forms, API routes, models and the seed script.
 * Keep this file free of server-only imports: client forms use it too.
 */

// ---------- enums ----------

export const APPOINTMENT_STATUSES = [
  "new",
  "contacted",
  "confirmed",
  "completed",
  "cancelled",
  "no-show",
] as const;
export const APPOINTMENT_SLOTS = ["morning", "afternoon"] as const;
export const APPOINTMENT_SOURCES = [
  "hero-form",
  "home-section",
  "booking-sheet",
  "book-page",
  "service-page",
  "contact-page",
] as const;
export const FEEDBACK_STATUSES = ["new", "read"] as const;
export const GALLERY_CATEGORIES = [
  "clinic",
  "surgery",
  "events",
  "awards",
] as const;
export const VIDEO_PLATFORMS = ["youtube", "instagram"] as const;
export const FAQ_CATEGORIES = [
  "general",
  "cataract",
  "cornea",
  "lasik",
  "appointments",
] as const;
export const ADMIN_ROLES = ["admin", "staff"] as const;

// ---------- building blocks ----------

/** Forms send "" for an untouched optional field. */
const emptyToUndefined = (value: unknown) =>
  value === "" || value === null || Number.isNaN(value) ? undefined : value;

/**
 * Reduces the usual ways of writing an Indian mobile number (+91, 0091, leading
 * 0, spaces, dashes) to its 10 digits. Anything else is returned as it came, so
 * that validation rejects it.
 */
export function normaliseIndianMobile(input: string) {
  const compact = input.replace(/[\s().-]/g, "");
  return /^(?:\+91|0091|91|0)?([6-9]\d{9})$/.exec(compact)?.[1] ?? compact;
}

export const indianMobileSchema = z
  .string()
  .trim()
  .min(1, "Enter your mobile number")
  .transform(normaliseIndianMobile)
  .pipe(
    z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  );

const nameSchema = z
  .string()
  .trim()
  .min(2, "Enter your full name")
  .max(80, "Keep the name under 80 characters");

const optionalEmailSchema = z.preprocess(
  emptyToUndefined,
  z.email("Enter a valid email address").max(254).optional(),
);

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const slugSchema = z.string().regex(SLUG);
const textSchema = z.string().trim().min(1);

// ---------- appointment dates ----------

export const BOOKING_WINDOW_DAYS = 60;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Today's date in India as YYYY-MM-DD, whatever the server's time zone. */
export function todayInIndia(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(
    now,
  );
}

/** First and last bookable dates, for a date input's `min` and `max`. */
export function bookingWindow(now = new Date()) {
  const min = todayInIndia(now);
  const max = new Date(Date.parse(min) + BOOKING_WINDOW_DAYS * DAY_MS)
    .toISOString()
    .slice(0, 10);
  return { min, max };
}

/**
 * Whether a clinic sees patients on a date (YYYY-MM-DD). Clinics visited monthly
 * have no weekly schedule, so any date can be requested.
 */
export function isClinicOpenOn(
  date: string,
  schedule: Pick<ClinicSchedule[number], "day">[],
) {
  if (schedule.length === 0) return true;
  const weekday = new Date(date).getUTCDay();
  return schedule.some(({ day }) => day === weekday);
}

// ---------- public forms ----------

export const appointmentSchema = z.object({
  name: nameSchema,
  phone: indianMobileSchema,
  email: optionalEmailSchema,
  age: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number("Enter a valid age")
      .int("Enter a valid age")
      .min(0, "Enter a valid age")
      .max(120, "Enter a valid age")
      .optional(),
  ),
  /** Slug. */
  clinic: z.string().regex(SLUG, "Select a clinic"),
  /** Slug. Left empty for "Not sure / General check-up". */
  service: z.preprocess(
    (value) => emptyToUndefined(value) ?? null,
    z.string().regex(SLUG, "Select a treatment").nullable(),
  ),
  /**
   * YYYY-MM-DD. Whether the clinic is open that day depends on the clinic, so
   * appointmentSchemaFor() checks it.
   */
  preferredDate: z.iso
    .date({ error: "Choose a date", abort: true })
    .refine((date) => {
      const { min, max } = bookingWindow();
      return date >= min && date <= max;
    }, `Choose a date within the next ${BOOKING_WINDOW_DAYS} days`),
  preferredSlot: z.preprocess(
    emptyToUndefined,
    z.enum(APPOINTMENT_SLOTS).optional(),
  ),
  message: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .max(500, "Keep the message under 500 characters")
      .optional(),
  ),
  consent: z.literal(true, "Please agree so that we can contact you"),
  source: z.enum(APPOINTMENT_SOURCES),
  utm: z
    .object({
      source: z.string().max(100).optional(),
      medium: z.string().max(100).optional(),
      campaign: z.string().max(100).optional(),
    })
    .optional(),
});

/**
 * appointmentSchema, plus what depends on the clinics: that the chosen one
 * exists and is open on the chosen date. For both the form and the API.
 */
export function appointmentSchemaFor(
  clinics: { slug: string; schedule: { day: number }[] }[],
) {
  return appointmentSchema.superRefine(({ clinic, preferredDate }, ctx) => {
    const chosen = clinics.find(({ slug }) => slug === clinic);
    if (!chosen) {
      ctx.addIssue({
        code: "custom",
        path: ["clinic"],
        message: "Select a clinic",
      });
    } else if (!isClinicOpenOn(preferredDate, chosen.schedule)) {
      ctx.addIssue({
        code: "custom",
        path: ["preferredDate"],
        message: "The clinic is closed that day. Choose another date",
      });
    }
  });
}

/**
 * Form field that people can't see. Bots that fill in everything give themselves
 * away. The name means nothing to browsers, so they don't autofill it.
 */
export const HONEYPOT = "ref_note";

export const feedbackSchema = z.object({
  name: nameSchema,
  phone: z.preprocess(emptyToUndefined, indianMobileSchema.optional()),
  email: optionalEmailSchema,
  rating: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1).max(5).optional(),
  ),
  message: z
    .string()
    .trim()
    .min(5, "Tell us a little more")
    .max(1000, "Keep the message under 1000 characters"),
  consent: z.literal(true, "Please agree so that we can read your feedback"),
});

// ---------- content ----------

const publishable = {
  order: z.number().int().default(0),
  isPublished: z.boolean().default(true),
};

const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

const clinicScheduleSchema = z
  .array(
    z.object({
      /** 0 = Sunday. */
      day: z.number().int().min(0).max(6),
      sessions: z
        .array(
          z
            .object({ start: timeSchema, end: timeSchema })
            .refine(({ start, end }) => start < end, "Ends before it starts"),
        )
        .min(1),
    }),
  )
  .default([]);

export const clinicSchema = z.object({
  name: textSchema,
  slug: slugSchema,
  city: textSchema,
  address: textSchema,
  mapUrl: z.url().optional(),
  mapEmbedUrl: z.url().optional(),
  phones: z.array(textSchema).min(1),
  whatsapp: textSchema.optional(),
  schedule: clinicScheduleSchema,
  visitFrequency: textSchema.optional(),
  isPrimary: z.boolean().default(false),
  ...publishable,
});

export const serviceSchema = z.object({
  title: textSchema,
  slug: slugSchema,
  /** lucide icon name */
  icon: textSchema,
  /** Square picture, shown in a circle in place of the icon. */
  imageUrl: textSchema.optional(),
  shortDescription: textSchema,
  heroDescription: textSchema.optional(),
  /** markdown */
  overview: textSchema.optional(),
  symptoms: z.array(textSchema).default([]),
  treatments: z
    .array(z.object({ name: textSchema, description: textSchema.optional() }))
    .default([]),
  procedureSteps: z
    .array(z.object({ title: textSchema, description: textSchema }))
    .default([]),
  /** markdown */
  recovery: textSchema.optional(),
  faqs: z.array(z.object({ q: textSchema, a: textSchema })).default([]),
  seo: z.object({ title: textSchema, description: textSchema }).optional(),
  featuredOnHome: z.boolean().default(false),
  ...publishable,
});

export const testimonialSchema = z
  .object({
    name: textSchema,
    city: textSchema.optional(),
    treatment: textSchema.optional(),
    rating: z.number().int().min(1).max(5),
    quote: textSchema,
    photoUrl: textSchema.optional(),
    videoUrl: z.url().optional(),
    consentOnFile: z.boolean(),
    featured: z.boolean().default(false),
    ...publishable,
  })
  .refine(({ isPublished, consentOnFile }) => consentOnFile || !isPublished, {
    path: ["isPublished"],
    error: "A testimonial needs the patient's consent before publishing",
  });

export const faqSchema = z.object({
  question: textSchema,
  answer: textSchema,
  category: z.enum(FAQ_CATEGORIES),
  ...publishable,
});

export const galleryItemSchema = z.object({
  title: textSchema.optional(),
  imageUrl: textSchema,
  alt: textSchema,
  category: z.enum(GALLERY_CATEGORIES),
  ...publishable,
});

export const videoSchema = z.object({
  title: textSchema,
  platform: z.enum(VIDEO_PLATFORMS),
  url: z.url(),
  thumbnailUrl: textSchema.optional(),
  ...publishable,
});

export const awardSchema = z.object({
  title: textSchema,
  organisation: textSchema.optional(),
  year: z.number().int().min(1950).max(2100).optional(),
  description: textSchema.optional(),
  imageUrl: textSchema.optional(),
  ...publishable,
});

export const siteSettingsSchema = z.object({
  primaryPhone: textSchema,
  landline: textSchema.optional(),
  email: z.email(),
  whatsapp: textSchema.optional(),
  socials: z
    .object({
      instagram: z.url().optional(),
      facebook: z.url().optional(),
      youtube: z.url().optional(),
      x: z.url().optional(),
    })
    .default({}),
  stats: z
    .array(
      z.object({
        label: textSchema,
        /** As displayed, e.g. "45,000". */
        value: textSchema,
        suffix: z.string().default(""),
      }),
    )
    .default([]),
});

// ---------- types ----------

/** What a form holds, before validation. */
export type AppointmentFormValues = z.input<typeof appointmentSchema>;
/** Validated and normalised. */
export type AppointmentInput = z.output<typeof appointmentSchema>;
export type FeedbackFormValues = z.input<typeof feedbackSchema>;
export type FeedbackInput = z.output<typeof feedbackSchema>;

export type ClinicSchedule = z.output<typeof clinicScheduleSchema>;
export type ClinicData = z.output<typeof clinicSchema>;
export type ServiceData = z.output<typeof serviceSchema>;
export type TestimonialData = z.output<typeof testimonialSchema>;
export type FaqData = z.output<typeof faqSchema>;
export type GalleryItemData = z.output<typeof galleryItemSchema>;
export type VideoData = z.output<typeof videoSchema>;
export type AwardData = z.output<typeof awardSchema>;
export type SiteSettingsData = z.output<typeof siteSettingsSchema>;
