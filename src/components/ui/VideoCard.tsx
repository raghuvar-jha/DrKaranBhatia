"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { videoEmbed } from "@/lib/videos";
import { Card } from "./Card";

type VideoCardProps = { title: string; url: string; thumbnail?: string };

/**
 * A picture with a play button. Nothing is loaded from YouTube or Instagram until
 * it's pressed.
 */
export function VideoCard({ title, url, thumbnail }: VideoCardProps) {
  const [playing, setPlaying] = useState(false);
  const embed = videoEmbed(url);
  if (!embed) return null;

  const isReel = embed.platform === "instagram";
  return (
    <Card as="article" className="flex h-full flex-col overflow-hidden">
      <div
        className={cn(
          "relative isolate overflow-hidden bg-linear-160 from-primary-400 to-navy-900",
          isReel ? "aspect-4/5" : "aspect-video",
          // Instagram's player is taller than the video.
          isReel && playing && "aspect-auto h-[34rem]",
        )}
      >
        {playing ? (
          <iframe
            // The button that had focus is gone.
            ref={(frame) => frame?.focus()}
            src={embed.src}
            title={title}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 size-full bg-white"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 flex items-center justify-center -outline-offset-4"
          >
            {thumbnail && (
              <Image
                src={thumbnail}
                alt=""
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="-z-10 object-cover"
              />
            )}
            <span className="sr-only">Play: {title}</span>
            <span
              aria-hidden
              className="flex size-16 items-center justify-center rounded-full bg-white text-primary-600 shadow-float transition-transform group-hover:scale-110 motion-reduce:transition-none"
            >
              <Play className="ml-1 size-7 fill-current" />
            </span>
          </button>
        )}
      </div>
      <div className="p-4 lg:p-5">
        <h3>{title}</h3>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="-mb-2 inline-flex min-h-12 items-center text-small font-semibold text-primary-700 hover:underline"
        >
          Watch on {isReel ? "Instagram" : "YouTube"}
          <span className="sr-only">: {title} (opens in a new tab)</span>
        </a>
      </div>
    </Card>
  );
}
