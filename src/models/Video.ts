import { Schema } from "mongoose";
import { VIDEO_PLATFORMS, type VideoData } from "@/lib/validators";
import { defineModel } from "./define-model";
import { publishable } from "./publishable";

const videoSchema = new Schema<VideoData>(
  {
    title: { type: String, required: true },
    platform: { type: String, enum: VIDEO_PLATFORMS, required: true },
    url: { type: String, required: true },
    thumbnailUrl: String,
    ...publishable,
  },
  { timestamps: true },
);

export const Video = defineModel("Video", videoSchema);
