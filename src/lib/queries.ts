import "server-only";

import type { Model } from "mongoose";
import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";
import { Award } from "@/models/Award";
import { Clinic } from "@/models/Clinic";
import { Faq } from "@/models/Faq";
import { GalleryItem } from "@/models/GalleryItem";
import { Service } from "@/models/Service";
import { SITE_SETTINGS_KEY, SiteSettings } from "@/models/SiteSettings";
import { Testimonial } from "@/models/Testimonial";
import { Video } from "@/models/Video";
import awards from "@/data/awards.json";
import clinics from "@/data/clinics.json";
import faqs from "@/data/faqs.json";
import gallery from "@/data/gallery.json";
import services from "@/data/services.json";
import siteSettings from "@/data/site-settings.json";
import testimonials from "@/data/testimonials.json";
import videos from "@/data/videos.json";
import { connectDb } from "./db";
import { seedRecords } from "./seed-data";
import { stripUnverified } from "./todo-verify";
import {
  awardSchema,
  clinicSchema,
  faqSchema,
  galleryItemSchema,
  serviceSchema,
  siteSettingsSchema,
  testimonialSchema,
  videoSchema,
} from "./validators";
import type {
  AwardData,
  ClinicData,
  FaqData,
  GalleryItemData,
  ServiceData,
  SiteSettingsData,
  TestimonialData,
  VideoData,
} from "./validators";

/*
 * Read-only getters for public pages. Two layers of caching:
 * - `cache()` dedupes calls within one render.
 * - "use cache" lets pages prerender, refreshing hourly. After an admin edit,
 *   expire the matching tag to update sooner.
 *
 * Without MONGODB_URI they return src/data, so the site can be worked on and
 * built before there's a database.
 */

type Saved<T> = T & { id: string };

export const getSiteSettings = cache(
  async (): Promise<SiteSettingsData | null> => {
    "use cache";
    cacheLife("hours");
    cacheTag("site-settings");

    if (!hasDatabase()) {
      return siteSettingsSchema.parse(stripUnverified(siteSettings).value);
    }
    await connectDb();
    const doc = await SiteSettings.findOne({ key: SITE_SETTINGS_KEY })
      .select("-_id -key -createdAt -updatedAt -__v")
      .lean();
    if (!doc) return null;
    const settings = toPlain<SiteSettingsData>(doc);
    // Mongoose doesn't store empty objects, so `socials` can be missing.
    return { ...settings, socials: settings.socials ?? {} };
  },
);

/** The main clinic first. */
export const getClinics = cache(async (): Promise<Saved<ClinicData>[]> => {
  "use cache";
  cacheLife("hours");
  cacheTag("clinics");

  if (!hasDatabase()) return seedRecords(clinicSchema, clinics);
  return findPublished(Clinic, {}, { isPrimary: -1, order: 1 });
});

export const getServices = cache(async (): Promise<Saved<ServiceData>[]> => {
  "use cache";
  cacheLife("hours");
  cacheTag("services");

  if (!hasDatabase()) return seedRecords(serviceSchema, services);
  return findPublished(Service);
});

export const getFeaturedServices = cache(async () =>
  (await getServices()).filter((service) => service.featuredOnHome),
);

export const getServiceBySlug = cache(
  async (slug: string) =>
    (await getServices()).find((service) => service.slug === slug) ?? null,
);

/** Only testimonials with the patient's consent, whatever `isPublished` says. */
export const getTestimonials = cache(
  async (): Promise<Saved<TestimonialData>[]> => {
    "use cache";
    cacheLife("hours");
    cacheTag("testimonials");

    if (!hasDatabase()) return seedRecords(testimonialSchema, testimonials);
    return findPublished(Testimonial, { consentOnFile: true });
  },
);

/**
 * TODO(content): the reviews in src/data/testimonials.json need the patients'
 * consent. Until then they're previewed in development, never shown to visitors.
 */
export const getTestimonialsOrDrafts = cache(async () => {
  const published = await getTestimonials();
  return published.length === 0 && process.env.NODE_ENV !== "production"
    ? seedRecords(testimonialSchema, testimonials, { drafts: true })
    : published;
});

export const getFeaturedTestimonials = cache(async () =>
  (await getTestimonials()).filter((testimonial) => testimonial.featured),
);

export const getFaqs = cache(async (): Promise<Saved<FaqData>[]> => {
  "use cache";
  cacheLife("hours");
  cacheTag("faqs");

  if (!hasDatabase()) return seedRecords(faqSchema, faqs);
  return findPublished(Faq);
});

export const getGalleryItems = cache(
  async (): Promise<Saved<GalleryItemData>[]> => {
    "use cache";
    cacheLife("hours");
    cacheTag("gallery");

    if (!hasDatabase()) return seedRecords(galleryItemSchema, gallery);
    return findPublished(GalleryItem);
  },
);

export const getVideos = cache(async (): Promise<Saved<VideoData>[]> => {
  "use cache";
  cacheLife("hours");
  cacheTag("videos");

  if (!hasDatabase()) return seedRecords(videoSchema, videos);
  return findPublished(Video);
});

export const getAwards = cache(async (): Promise<Saved<AwardData>[]> => {
  "use cache";
  cacheLife("hours");
  cacheTag("awards");

  if (!hasDatabase()) return seedRecords(awardSchema, awards);
  return findPublished(Award);
});

/** What the booking form needs to know, and no more: it's sent to the browser. */
export const getBookingOptions = cache(async () => {
  const [clinics, services] = await Promise.all([getClinics(), getServices()]);
  return {
    clinics: clinics.map(({ slug, name, city, phones, schedule }) => ({
      slug,
      label: `${city} · ${name}`,
      phone: phones[0]!,
      /** Empty for clinics visited monthly. */
      schedule: schedule.map(({ day }) => ({ day })),
    })),
    services: services.map(({ slug, title }) => ({ slug, label: title })),
  };
});

export type BookingOptions = Awaited<ReturnType<typeof getBookingOptions>>;

// ---------- helpers ----------

function hasDatabase() {
  return Boolean(process.env.MONGODB_URI);
}

async function findPublished<T>(
  model: Model<T>,
  filter: Record<string, unknown> = {},
  sort: Record<string, 1 | -1> = { order: 1 },
): Promise<Saved<T>[]> {
  await connectDb();
  const docs = await model
    .find({ ...filter, isPublished: true })
    .sort({ ...sort, _id: 1 }) // a stable order when the rest ties
    .select("-createdAt -updatedAt -__v")
    .lean();

  return docs.map((doc) => {
    const { _id, ...rest } = toPlain<T & { _id: string }>(doc);
    return { ...rest, id: _id } as unknown as Saved<T>;
  });
}

/** ObjectIds aren't serialisable, so they can't be cached or sent to the client. */
function toPlain<T>(doc: unknown): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}
