import { Schema } from "mongoose";
import { FAQ_CATEGORIES, type FaqData } from "@/lib/validators";
import { defineModel } from "./define-model";
import { publishable } from "./publishable";

const faqSchema = new Schema<FaqData>(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    category: { type: String, enum: FAQ_CATEGORIES, required: true },
    ...publishable,
  },
  { timestamps: true },
);

export const Faq = defineModel("Faq", faqSchema);
