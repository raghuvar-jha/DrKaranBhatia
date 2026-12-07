import { Schema } from "mongoose";
import { GALLERY_CATEGORIES, type GalleryItemData } from "@/lib/validators";
import { defineModel } from "./define-model";
import { publishable } from "./publishable";

const galleryItemSchema = new Schema<GalleryItemData>(
  {
    title: String,
    imageUrl: { type: String, required: true },
    alt: { type: String, required: true },
    category: { type: String, enum: GALLERY_CATEGORIES, required: true },
    ...publishable,
  },
  { timestamps: true },
);

export const GalleryItem = defineModel("GalleryItem", galleryItemSchema);
