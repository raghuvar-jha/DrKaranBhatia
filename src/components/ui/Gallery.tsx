"use client";

import Image from "next/image";
import { useState } from "react";
import type { GalleryItemData } from "@/lib/validators";
import { Lightbox } from "./Lightbox";

export type Photo = Pick<
  GalleryItemData,
  "imageUrl" | "alt" | "title" | "category"
> & { id: string };

const categories: { value: Photo["category"]; label: string }[] = [
  { value: "clinic", label: "Clinics" },
  { value: "surgery", label: "Operating theatre" },
  { value: "events", label: "Events" },
  { value: "awards", label: "Awards" },
];

export function Gallery({ photos }: { photos: Photo[] }) {
  const [category, setCategory] = useState<Photo["category"] | "all">("all");
  const [open, setOpen] = useState<number | null>(null);

  const used = categories.filter(({ value }) =>
    photos.some((photo) => photo.category === value),
  );
  const shown = photos.filter(
    (photo) => category === "all" || photo.category === category,
  );

  return (
    <>
      {used.length > 1 && (
        <div
          role="group"
          aria-label="Show"
          className="mb-6 flex flex-wrap gap-2"
        >
          {[{ value: "all" as const, label: "All" }, ...used].map(
            ({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={category === value}
                onClick={() => setCategory(value)}
                className="min-h-12 rounded-full border border-line bg-white px-5 text-small font-semibold text-navy-900 hover:border-primary-500 aria-pressed:border-primary-700 aria-pressed:bg-primary-700 aria-pressed:text-white"
              >
                {label}
              </button>
            ),
          )}
        </div>
      )}
      <p role="status" className="sr-only">
        {shown.length} {shown.length === 1 ? "photo" : "photos"}
      </p>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:gap-[22px]">
        {shown.map((photo, index) => (
          <li key={photo.id}>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setOpen(index)}
              className="group relative block aspect-4/3 w-full overflow-hidden rounded-lg bg-primary-50 shadow-card"
            >
              <Image
                src={photo.imageUrl}
                alt={photo.alt}
                fill
                sizes="(min-width: 768px) 33vw, 50vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
              />
            </button>
          </li>
        ))}
      </ul>
      {open !== null && (
        <Lightbox photos={shown} start={open} onClose={() => setOpen(null)} />
      )}
    </>
  );
}
