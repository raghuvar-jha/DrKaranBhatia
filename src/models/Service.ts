import { Schema } from "mongoose";
import type { ServiceData } from "@/lib/validators";
import { defineModel } from "./define-model";
import { publishable } from "./publishable";

const noId = { _id: false };

const serviceSchema = new Schema<ServiceData>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    icon: { type: String, required: true },
    imageUrl: String,
    shortDescription: { type: String, required: true },
    heroDescription: String,
    overview: String,
    symptoms: { type: [String], default: [] },
    treatments: {
      type: [
        new Schema(
          { name: { type: String, required: true }, description: String },
          noId,
        ),
      ],
      default: [],
    },
    procedureSteps: {
      type: [new Schema({ title: String, description: String }, noId)],
      default: [],
    },
    recovery: String,
    faqs: {
      type: [new Schema({ q: String, a: String }, noId)],
      default: [],
    },
    seo: { type: new Schema({ title: String, description: String }, noId) },
    featuredOnHome: { type: Boolean, default: false },
    ...publishable,
  },
  { timestamps: true },
);

export const Service = defineModel("Service", serviceSchema);
