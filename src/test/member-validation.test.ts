import { describe, expect, it } from "vitest";
import { accessInput, assertOwnerPreserved } from "@/lib/member-validation";

describe("Member access", () => {
  const userId = "adbd8ddc-df6b-42c6-9ca1-88d2f36be994";
  it("can accept a pending member", () => {
    expect(accessInput.parse({ userId, status: "active", trainings: ["seducao"] }).status).toBe("active");
  });
  it("can refuse a member separately from pending", () => {
    expect(accessInput.parse({ userId, status: "rejected", trainings: [] }).status).toBe("rejected");
  });
  it("can suspend member access", () => {
    expect(accessInput.parse({ userId, status: "suspended", trainings: [] }).status).toBe("suspended");
  });
  it("does not allow suspension of the exclusive owner", () => {
    expect(() => assertOwnerPreserved(true, "suspended")).toThrow();
  });
  it("supports separate mentorship access", () => {
    expect(accessInput.parse({ userId, status: "active", trainings: ["mentoria"] }).trainings).toEqual(["mentoria"]);
  });
});