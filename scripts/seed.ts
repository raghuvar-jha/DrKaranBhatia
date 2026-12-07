/**
 * Loads src/data into MongoDB: `npm run seed`.
 *
 * Safe to run again. Records are matched on a natural key and updated, never
 * duplicated or deleted. `isPublished` is only set when a record is first
 * created, so a re-seed can't bring back something staff have taken down.
 */
import { existsSync } from "node:fs";
import mongoose, { type Model } from "mongoose";
import type { ZodType } from "zod";
import awards from "@/data/awards.json";
import clinics from "@/data/clinics.json";
import faqs from "@/data/faqs.json";
import gallery from "@/data/gallery.json";
import services from "@/data/services.json";
import siteSettings from "@/data/site-settings.json";
import testimonials from "@/data/testimonials.json";
import videos from "@/data/videos.json";
import { connectDb } from "@/lib/db";
import { stripUnverified } from "@/lib/todo-verify";
import {
  awardSchema,
  clinicSchema,
  faqSchema,
  galleryItemSchema,
  serviceSchema,
  siteSettingsSchema,
  testimonialSchema,
  videoSchema,
} from "@/lib/validators";
import { AdminUser } from "@/models/AdminUser";
import { Appointment } from "@/models/Appointment";
import { Award } from "@/models/Award";
import { Clinic } from "@/models/Clinic";
import { Faq } from "@/models/Faq";
import { Feedback } from "@/models/Feedback";
import { GalleryItem } from "@/models/GalleryItem";
import { Service } from "@/models/Service";
import { SITE_SETTINGS_KEY, SiteSettings } from "@/models/SiteSettings";
import { Testimonial } from "@/models/Testimonial";
import { Video } from "@/models/Video";

type Json = Record<string, unknown>;

type SeedSet = {
  label: string;
  model: Model<Json>;
  schema: ZodType;
  /** Field that identifies a record between runs. */
  key: string;
  records: Json[];
};

const seedSet = <T>(set: Omit<SeedSet, "model"> & { model: Model<T> }) =>
  set as unknown as SeedSet;

const sets = [
  seedSet({
    label: "Clinics",
    model: Clinic,
    schema: clinicSchema,
    key: "slug",
    records: clinics,
  }),
  seedSet({
    label: "Services",
    model: Service,
    schema: serviceSchema,
    key: "slug",
    records: services,
  }),
  seedSet({
    label: "Testimonials",
    model: Testimonial,
    schema: testimonialSchema,
    key: "name",
    records: testimonials,
  }),
  seedSet({
    label: "FAQs",
    model: Faq,
    schema: faqSchema,
    key: "question",
    records: faqs,
  }),
  seedSet({
    label: "Gallery",
    model: GalleryItem,
    schema: galleryItemSchema,
    key: "imageUrl",
    records: gallery,
  }),
  seedSet({
    label: "Videos",
    model: Video,
    schema: videoSchema,
    key: "url",
    records: videos,
  }),
  seedSet({
    label: "Awards",
    model: Award,
    schema: awardSchema,
    key: "title",
    records: awards,
  }),
  seedSet({
    label: "Site settings",
    model: SiteSettings,
    schema: siteSettingsSchema,
    key: "key",
    records: [{ key: SITE_SETTINGS_KEY, ...siteSettings }],
  }),
];

/** Validates one record. Returns only the fields the JSON provides. */
function prepare(set: SeedSet, record: Json) {
  const { value, unverified } = stripUnverified(record);
  const parsed = set.schema.safeParse(value);
  if (parsed.success) {
    return { value: value as Json, unverified };
  }

  const problems = parsed.error.issues.map(
    (issue) => `${issue.path.join(".") || "record"}: ${issue.message}`,
  );
  // Missing because it's still TODO_VERIFY: skip it. Anything else is a mistake
  // in the JSON.
  const allUnverified = parsed.error.issues.every((issue) =>
    unverified.some(
      (path) =>
        path === issue.path.join(".") ||
        path.startsWith(`${issue.path.join(".")}[`),
    ),
  );
  if (!allUnverified) {
    throw new Error(
      `${set.label} "${String(record[set.key])}" is invalid:\n  ${problems.join("\n  ")}`,
    );
  }
  return { value: null, unverified };
}

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");

  // Validate everything before writing anything.
  const prepared = sets.map((set) => ({
    set,
    rows: set.records.map((record) => ({ record, ...prepare(set, record) })),
  }));

  await connectDb();

  const models = [
    ...sets.map((set) => set.model),
    Appointment,
    Feedback,
    AdminUser,
  ] as Model<Json>[];
  for (const model of models) await model.createIndexes();

  const todo: string[] = [];

  for (const { set, rows } of prepared) {
    const count = { created: 0, updated: 0, unchanged: 0, skipped: 0 };

    for (const { record, value, unverified } of rows) {
      const name = String(record.slug ?? record.name ?? record[set.key]);
      if (unverified.length > 0) {
        todo.push(
          `${set.label} · ${name}: ${unverified.join(", ")}${value ? "" : " (skipped)"}`,
        );
      }
      if (!value) {
        count.skipped++;
        continue;
      }

      const filter = { [set.key]: value[set.key] };
      const existing = await set.model.findOne(filter);
      if (!existing) {
        await set.model.create(value);
        count.created++;
        continue;
      }
      const fields = { ...value };
      delete fields.isPublished;
      existing.set(fields);
      if (existing.isModified()) {
        await existing.save();
        count.updated++;
      } else {
        count.unchanged++;
      }
    }

    console.log(
      `${set.label.padEnd(14)} ${
        Object.entries(count)
          .filter(([, n]) => n > 0)
          .map(([label, n]) => `${n} ${label}`)
          .join(", ") || "nothing to seed"
      }`,
    );
  }

  if (todo.length > 0) {
    console.log(`\nStill to verify with the client:\n- ${todo.join("\n- ")}`);
  }
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
