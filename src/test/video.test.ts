import { describe, expect, it } from "vitest";
import { toEmbedUrl } from "@/lib/video";

describe("toEmbedUrl", () => {
  it("plays a Google Drive file inside the platform", () => {
    expect(toEmbedUrl("https://drive.google.com/file/d/abc123/view?usp=sharing")).toBe("https://drive.google.com/file/d/abc123/preview");
  });
  it("uses the privacy-enhanced YouTube player with fewer external distractions", () => {
    const result = toEmbedUrl("https://www.youtube.com/watch?v=xyz");
    expect(result).not.toBeNull();
    const embed = new URL(result!);
    expect(embed.origin).toBe("https://www.youtube-nocookie.com");
    expect(embed.pathname).toBe("/embed/xyz");
    expect(embed.searchParams.get("controls")).toBe("1");
    expect(embed.searchParams.get("rel")).toBe("0");
    expect(embed.searchParams.get("modestbranding")).toBe("1");
    expect(embed.searchParams.get("playsinline")).toBe("1");
    expect(embed.searchParams.get("iv_load_policy")).toBe("3");
  });
  it("keeps YouTube play and pause controls for short and live links", () => {
    for (const source of ["https://youtu.be/xyz", "https://www.youtube.com/live/xyz"]) {
      const embed = new URL(toEmbedUrl(source)!);
      expect(embed.pathname).toBe("/embed/xyz");
      expect(embed.searchParams.get("controls")).toBe("1");
    }
  });
  it("leaves an empty lesson without a video", () => {
    expect(toEmbedUrl("  ")).toBeNull();
  });
});
