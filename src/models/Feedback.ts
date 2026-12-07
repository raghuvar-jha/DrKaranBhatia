import { Schema } from "mongoose";
import { FEEDBACK_STATUSES, type FeedbackInput } from "@/lib/validators";
import { defineModel } from "./define-model";

export type FeedbackDoc = FeedbackInput & {
  status: (typeof FEEDBACK_STATUSES)[number];
  createdAt: Date;
  updatedAt: Date;
};

const feedbackSchema = new Schema<FeedbackDoc>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    phone: String,
    email: String,
    rating: { type: Number, min: 1, max: 5 },
    message: { type: String, required: true, maxlength: 1000 },
    consent: { type: Boolean, required: true },
    status: { type: String, enum: FEEDBACK_STATUSES, default: "new" },
  },
  { timestamps: true },
);

export const Feedback = defineModel("Feedback", feedbackSchema);
