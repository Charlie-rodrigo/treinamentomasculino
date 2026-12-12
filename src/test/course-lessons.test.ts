import { describe, expect, it } from "vitest";
import { isCourseIntroduction } from "@/lib/course-lessons";

describe("course introduction", () => {
  it("separates the Development introduction from numbered module lessons", () => {
    expect(isCourseIntroduction("desenvolvimento", 0)).toBe(true);
    expect(isCourseIntroduction("desenvolvimento", 1)).toBe(false);
  });
  it("does not change lesson grouping in other courses", () => {
    expect(isCourseIntroduction("seducao", 0)).toBe(false);
    expect(isCourseIntroduction("mentoria", 0)).toBe(false);
  });
});