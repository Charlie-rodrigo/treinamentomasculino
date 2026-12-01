import { describe, expect, it } from "vitest";
import { toEmbedUrl } from "@/lib/video";

describe("toEmbedUrl", () => {
  it("plays a Google Drive file inside the platform", () => {
    expect(toEmbedUrl("https://drive.google.com/file/d/abc123/view?usp=sharing")).toBe("https://drive.google.com/file/d/abc123/preview");
  });
  it("plays YouTube links", () => {
    expect(toEmbedUrl("https://www.youtube.com/watch?v=xyz")).toBe("https://www.youtube.com/embed/xyz");
  });
  it("leaves an empty lesson without a video", () => {
    expect(toEmbedUrl("  ")).toBeNull();
  });
});
