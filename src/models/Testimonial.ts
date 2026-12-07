import { Schema } from "mongoose";
import type { TestimonialData } from "@/lib/validators";
import { defineModel } from "./define-model";
import { publishable } from "./publishable";

const testimonialSchema = new Schema<TestimonialData>(
  {
    name: { type: String, required: true },
    city: String,
    treatment: String,
    rating: { type: Number, required: true, min: 1, max: 5 },
    quote: { type: String, required: true },
    photoUrl: String,
    videoUrl: String,
    /** Only shown on the site when true; see lib/queries.ts. */
    consentOnFile: { type: Boolean, required: true, default: false },
    featured: { type: Boolean, default: false },
    ...publishable,
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Testimonial = defineModel("Testimonial", testimonialSchema);
