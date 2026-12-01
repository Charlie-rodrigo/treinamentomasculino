import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertActiveAdmin } from "./admin.server";

const trainings = z.array(z.enum(["seducao", "desenvolvimento"]));

export const listMembers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertActiveAdmin(context.supabase);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: profiles, error }, { data: roles }, { data: enrollments }] = await Promise.all([
      supabaseAdmin.from("profiles").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("user_roles").select("user_id, role"),
      supabaseAdmin.from("enrollments").select("user_id, training_id"),
    ]);
    if (error) throw new Error("Não foi possível carregar os membros.");
    return (profiles ?? []).map((p) => ({
      ...p,
      isAdmin: (roles ?? []).some((r) => r.user_id === p.id && r.role === "admin"),
      trainings: (enrollments ?? []).filter((e) => e.user_id === p.id).map((e) => e.training_id),
    }));
  });

export const createMember = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({
    name: z.string().trim().min(2).max(100), email: z.string().trim().email().max(255),
    whatsapp: z.string().trim().max(30), password: z.string().min(8).max(72), trainings,
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertActiveAdmin(context.supabase);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: data.email, password: data.password, email_confirm: true,
      user_metadata: { name: data.name, whatsapp: data.whatsapp },
    });
    if (error || !created.user) throw new Error(error?.message.includes("already") ? "Este e-mail já está registado." : "Não foi possível criar o membro.");
    await supabaseAdmin.from("profiles").update({ status: "active" }).eq("id", created.user.id);
    if (data.trainings.length) await supabaseAdmin.from("enrollments").insert(data.trainings.map((t) => ({ user_id: created.user.id, training_id: t })));
    return { ok: true };
  });

export const updateMemberAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ userId: z.string().uuid(), status: z.enum(["active", "suspended", "blocked"]), trainings }).parse(d))
  .handler(async ({ data, context }) => {
    await assertActiveAdmin(context.supabase);
    if (data.userId === context.userId && data.status !== "active") throw new Error("Não podes suspender a tua própria conta.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("profiles").update({ status: data.status }).eq("id", data.userId);
    await supabaseAdmin.from("enrollments").delete().eq("user_id", data.userId);
    if (data.trainings.length) await supabaseAdmin.from("enrollments").insert(data.trainings.map((t) => ({ user_id: data.userId, training_id: t })));
    if (data.status !== "active") await supabaseAdmin.auth.admin.signOut(data.userId).catch(() => undefined);
    return { ok: true };
  });

export const removeMember = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ userId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertActiveAdmin(context.supabase);
    if (data.userId === context.userId) throw new Error("Não podes remover a tua própria conta.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.userId);
    if (error) throw new Error("Não foi possível remover o membro.");
    return { ok: true };
  });
