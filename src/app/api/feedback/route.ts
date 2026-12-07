import mongoose from "mongoose";
import {
  badRequest,
  failed,
  invalid,
  logError,
  readJson,
  received,
  skipsSaving,
  tooMany,
} from "@/lib/api";
import { connectDb } from "@/lib/db";
import { createRateLimiter } from "@/lib/rate-limit";
import { feedbackSchema, HONEYPOT, type FeedbackInput } from "@/lib/validators";
import { Feedback } from "@/models/Feedback";

const isAllowed = createRateLimiter({
  name: "feedback",
  limit: 5,
  minutes: 10,
});

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return badRequest({ form: "Invalid request" });

  try {
    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) return invalid(parsed.error);

    // Let bots think it worked.
    if (body[HONEYPOT]) return received(new mongoose.Types.ObjectId());

    if (!(await isAllowed(request))) return tooMany();

    return received(await save(parsed.data));
  } catch (error) {
    logError("Feedback", error);
    return failed();
  }
}

async function save(feedback: FeedbackInput) {
  if (skipsSaving("feedback")) return new mongoose.Types.ObjectId();
  await connectDb();
  const { _id } = await Feedback.create(feedback);
  return _id;
}
