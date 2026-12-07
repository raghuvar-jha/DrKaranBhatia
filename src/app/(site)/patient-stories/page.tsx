import { MessageSquareHeart, Users } from "lucide-react";
import type { Metadata } from "next";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { Button } from "@/components/ui/Button";
import { ContentPlaceholder } from "@/components/ui/ContentPlaceholder";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TestimonialCard } from "@/components/ui/TestimonialCard";
import { VideoCard } from "@/components/ui/VideoCard";
import { SITE } from "@/lib/constants";
import { getTestimonialsOrDrafts } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Patient Stories",
  description: `What patients say about their eye care with ${SITE.name}.`,
  alternates: { canonical: "/patient-stories" },
};

export default async function PatientStoriesPage() {
  const stories = await getTestimonialsOrDrafts();
  const videos = stories.filter(({ videoUrl }) => videoUrl);

  return (
    <>
      <PageHero
        label="Patient Stories"
        href="/patient-stories"
        eyebrow="In their words"
        icon={Users}
        title="Patient Stories"
        lead="Every eye is different, and so are results. These are personal experiences."
      />
      <Section aria-label="Stories">
        <h2 className="sr-only">Stories</h2>
        {stories.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-[22px]">
            {stories.map((story) => (
              <li key={story.id}>
                <TestimonialCard
                  name={story.name}
                  quote={story.quote}
                  rating={story.rating}
                  treatment={story.treatment}
                  city={story.city}
                  photo={story.photoUrl}
                />
              </li>
            ))}
          </ul>
        ) : (
          <ContentPlaceholder what="Patient stories" />
        )}
        <div className="mt-8 flex flex-col items-start gap-4 rounded-lg bg-canvas p-5 sm:flex-row sm:items-center sm:justify-between lg:mt-12 lg:p-8">
          <div>
            <h2 className="text-h3">Been to see us?</h2>
            <p className="mt-1 text-muted">
              Tell us how it went. We don&apos;t publish anything without asking
              you.
            </p>
          </div>
          <Button
            variant="outline"
            icon={MessageSquareHeart}
            href="/faqs#feedback"
            className="max-sm:w-full"
          >
            Give feedback
          </Button>
        </div>
      </Section>
      {videos.length > 0 && (
        <Section aria-labelledby="videos-title" className="pt-0 lg:pt-0">
          <SectionHeading id="videos-title" title="On video" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-[22px]">
            {videos.map((story) => (
              <li key={story.id}>
                <VideoCard
                  title={`${story.name}'s story`}
                  url={story.videoUrl!}
                  thumbnail={story.photoUrl}
                />
              </li>
            ))}
          </ul>
        </Section>
      )}
      <CtaBand />
    </>
  );
}
