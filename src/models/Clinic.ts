import { Schema } from "mongoose";
import type { ClinicData } from "@/lib/validators";
import { defineModel } from "./define-model";
import { publishable } from "./publishable";

const sessionSchema = new Schema(
  {
    start: { type: String, required: true },
    end: { type: String, required: true },
  },
  { _id: false },
);

const scheduleSchema = new Schema(
  {
    day: { type: Number, required: true, min: 0, max: 6 },
    sessions: { type: [sessionSchema], required: true },
  },
  { _id: false },
);

const clinicSchema = new Schema<ClinicData>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    city: { type: String, required: true },
    address: { type: String, required: true },
    mapUrl: String,
    mapEmbedUrl: String,
    phones: { type: [String], required: true },
    whatsapp: String,
    schedule: { type: [scheduleSchema], default: [] },
    visitFrequency: String,
    isPrimary: { type: Boolean, default: false },
    ...publishable,
  },
  { timestamps: true },
);

export const Clinic = defineModel("Clinic", clinicSchema);
