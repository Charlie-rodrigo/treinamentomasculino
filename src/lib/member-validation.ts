import { z } from "zod";

export const memberStatus = z.enum(["pending", "active", "suspended", "blocked", "rejected"]);
export const accessInput = z.object({ userId: z.string().uuid(), status: memberStatus, trainings: z.array(z.string().min(1).max(100)) });
export function assertOwnerPreserved(isAdmin: boolean, status: string) {
  if (isAdmin && status !== "active") throw new Error("A conta do proprietário deve permanecer activa.");
}