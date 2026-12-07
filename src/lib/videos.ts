import type { VideoData } from "./validators";

/** The player for a YouTube or Instagram address, or null if it isn't one. */
export function videoEmbed(
  address: string,
): { platform: VideoData["platform"]; src: string } | null {
  const url = URL.canParse(address) ? new URL(address) : null;
  const host = url?.hostname.replace(/^(www|m)\./, "");
  if (!url || !host) return null;

  if (host === "instagram.com") {
    const id = /^\/(?:[\w.]+\/)?(?:reel|reels|p)\/([\w-]+)/.exec(
      url.pathname,
    )?.[1];
    return id
      ? {
          platform: "instagram",
          src: `https://www.instagram.com/reel/${id}/embed/`,
        }
      : null;
  }

  const id =
    host === "youtu.be"
      ? url.pathname.slice(1)
      : host === "youtube.com"
        ? (url.searchParams.get("v") ??
          /^\/(?:shorts|embed|live)\/([^/]+)/.exec(url.pathname)?.[1])
        : null;
  return id && /^[\w-]{11}$/.test(id)
    ? {
        platform: "youtube",
        src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`,
      }
    : null;
}
