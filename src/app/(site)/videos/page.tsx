import { Play } from "lucide-react";
import type { Metadata } from "next";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { ContentPlaceholder } from "@/components/ui/ContentPlaceholder";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VideoCard } from "@/components/ui/VideoCard";
import { SITE } from "@/lib/constants";
import { getVideos } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Eye Care Videos",
  description: `Videos about cataract, keratoconus, glaucoma and other eye conditions from ${SITE.name}.`,
  alternates: { canonical: "/videos" },
};

export default async function VideosPage() {
  const videos = await getVideos();
  // TODO(content): titles for the Instagram reels.
  const groups = [
    { platform: "youtube", id: "talks", title: "Eye conditions explained" },
    { platform: "instagram", id: "reels", title: "Vision Care Moments" },
  ]
    .map((group) => ({
      ...group,
      videos: videos.filter(({ platform }) => platform === group.platform),
    }))
    .filter((group) => group.videos.length > 0);

  return (
    <>
      <PageHero
        label="Videos"
        href="/videos"
        eyebrow="Watch"
        icon={Play}
        title="Videos"
        lead={`Eye care explained by ${SITE.name}.`}
      />
      {groups.length === 0 && (
        <Section aria-label="Videos">
          <ContentPlaceholder what="Videos" />
        </Section>
      )}
      {groups.map(({ platform, id, title, videos }, index) => (
        <Section
          key={id}
          aria-labelledby={id}
          className={cn(index > 0 && "pt-0 lg:pt-0")}
        >
          <SectionHeading id={id} title={title} />
          <ul
            className={cn(
              "grid gap-4 sm:grid-cols-2 lg:gap-[22px]",
              platform === "instagram" ? "lg:grid-cols-4" : "lg:grid-cols-3",
            )}
          >
            {videos.map((video) => (
              <li key={video.id}>
                <VideoCard
                  title={video.title}
                  url={video.url}
                  thumbnail={video.thumbnailUrl}
                />
              </li>
            ))}
          </ul>
        </Section>
      ))}
      <CtaBand />
    </>
  );
}
