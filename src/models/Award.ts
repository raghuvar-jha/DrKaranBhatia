import { Schema } from "mongoose";
import type { AwardData } from "@/lib/validators";
import { defineModel } from "./define-model";
import { publishable } from "./publishable";

const awardSchema = new Schema<AwardData>(
  {
    title: { type: String, required: true },
    organisation: String,
    year: Number,
    description: String,
    imageUrl: String,
    ...publishable,
  },
  { timestamps: true },
);

export const Award = defineModel("Award", awardSchema);
