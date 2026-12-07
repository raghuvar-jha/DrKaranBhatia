import { describe, expect, it } from "vitest";
import videos from "@/data/videos.json";
import { videoEmbed } from "./videos";

describe("videoEmbed", () => {
  it("finds the video in every kind of link", () => {
    for (const path of [
      "youtu.be/-qpr6Af1Py4?si=x",
      "www.youtube.com/watch?v=-qpr6Af1Py4&t=3",
      "m.youtube.com/shorts/-qpr6Af1Py4",
    ]) {
      expect(videoEmbed(`https://${path}`)?.src).toContain(
        "youtube-nocookie.com/embed/-qpr6Af1Py4?",
      );
    }
    expect(
      videoEmbed("https://www.instagram.com/reel/DVVJM8KgIX_/?a=b"),
    ).toEqual({
      platform: "instagram",
      src: "https://www.instagram.com/reel/DVVJM8KgIX_/embed/",
    });
  });

  it("refuses anything else", () => {
    for (const url of [
      "nope",
      "https://evil.example/watch?v=-qpr6Af1Py4",
      "https://youtube.com.evil.example/watch?v=-qpr6Af1Py4",
      "https://youtube.com/@someone",
      "https://www.instagram.com/someone/",
    ]) {
      expect(videoEmbed(url)).toBeNull();
    }
  });

  it("can play every seeded video", () => {
    for (const { url, platform } of videos) {
      expect(videoEmbed(url)?.platform).toBe(platform);
    }
  });
});
