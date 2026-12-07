import { Schema } from "mongoose";
import type { SiteSettingsData } from "@/lib/validators";
import { defineModel } from "./define-model";

/** There is a single settings document, and this is its key. */
export const SITE_SETTINGS_KEY = "site";

export type SiteSettingsDoc = SiteSettingsData & {
  key: typeof SITE_SETTINGS_KEY;
};

const siteSettingsSchema = new Schema<SiteSettingsDoc>(
  {
    key: {
      type: String,
      enum: [SITE_SETTINGS_KEY],
      default: SITE_SETTINGS_KEY,
      unique: true,
    },
    primaryPhone: { type: String, required: true },
    landline: String,
    email: { type: String, required: true },
    whatsapp: String,
    socials: {
      type: new Schema(
        { instagram: String, facebook: String, youtube: String, x: String },
        { _id: false },
      ),
      default: {},
    },
    stats: {
      type: [
        new Schema(
          {
            label: { type: String, required: true },
            value: { type: String, required: true },
            suffix: { type: String, default: "" },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
  },
  { timestamps: true },
);

export const SiteSettings = defineModel("SiteSettings", siteSettingsSchema);
