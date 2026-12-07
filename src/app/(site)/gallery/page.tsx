import { Images } from "lucide-react";
import type { Metadata } from "next";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { ContentPlaceholder } from "@/components/ui/ContentPlaceholder";
import { Gallery } from "@/components/ui/Gallery";
import { SITE } from "@/lib/constants";
import { getGalleryItems } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Photo Gallery",
  description: `Photos from award ceremonies, conferences and the clinics of ${SITE.name}.`,
  alternates: { canonical: "/gallery" },
};

export default async function GalleryPage() {
  const photos = await getGalleryItems();
  const hasClinics = photos.some(({ category }) => category === "clinic");

  return (
    <>
      <PageHero
        label="Photo Gallery"
        href="/gallery"
        eyebrow="Moments"
        icon={Images}
        title="Photo Gallery"
        lead="Tap a photo to see it larger."
      />
      <Section aria-label="Photos">
        <h2 className="sr-only">Photos</h2>
        {photos.length > 0 && (
          <Gallery
            photos={photos.map(({ id, imageUrl, alt, title, category }) => ({
              id,
              imageUrl,
              alt,
              title,
              category,
            }))}
          />
        )}
        {/* TODO(content): photos of the clinics and operating theatre. */}
        {!hasClinics && (
          <div className="mt-6">
            <ContentPlaceholder what="Photos of our clinics" />
          </div>
        )}
      </Section>
      <CtaBand />
    </>
  );
}
