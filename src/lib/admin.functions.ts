import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertActiveAdmin } from "./admin.server";
import { accessInput, assertOwnerPreserved } from "./member-validation";

const trainings = z.array(z.string().trim().min(1).max(100));

export const listMembers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertActiveAdmin(context.supabase);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: profiles, error }, { data: roles, error: roleError }, { data: enrollments, error: enrollmentError }] = await Promise.all([
      supabaseAdmin.from("profiles").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("user_roles").select("user_id, role"),
      supabaseAdmin.from("enrollments").select("user_id, training_id"),
    ]);
    if (error || roleError || enrollmentError) throw new Error("Não foi possível carregar os membros.");
    const signIns = new Map<string, string | null>();
    for (let page = 1; ; page++) {
      const { data, error: authError } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 1000 });
      if (authError) throw new Error("Não foi possível consultar os últimos acessos.");
      for (const user of data.users) signIns.set(user.id, user.last_sign_in_at ?? null);
      if (data.users.length < 1000) break;
    }
    return (profiles ?? []).map((p) => ({
      ...p,
      lastSignIn: signIns.get(p.id) ?? null,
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
    const { error: accessError } = await context.supabase.rpc("set_member_access", { _user_id: created.user.id, _status: "active", _trainings: data.trainings });
    if (accessError) {
      await supabaseAdmin.auth.admin.deleteUser(created.user.id);
      throw new Error("Não foi possível atribuir os acessos. O membro não foi criado.");
    }
    return { ok: true };
  });

export const updateMemberAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => accessInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertActiveAdmin(context.supabase);
    assertOwnerPreserved(data.userId === context.userId, data.status);
    const { error } = await context.supabase.rpc("set_member_access", { _user_id: data.userId, _status: data.status, _trainings: data.trainings });
    if (error) throw new Error("Não foi possível actualizar o acesso. Nenhuma alteração foi guardada.");
    return { ok: true };
  });

export const createTestStudent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertActiveAdmin(context.supabase);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = `aluno-teste-${crypto.randomUUID().slice(0, 8)}@versao-lapidada.example`;
    const password = `${crypto.randomUUID()}Aa7`;
    const { data, error } = await supabaseAdmin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { name: "Aluno de teste" } });
    if (error || !data.user) throw new Error("Não foi possível criar o aluno de teste.");
    const { data: products, error: productError } = await context.supabase.from("trainings").select("id");
    const { error: accessError } = productError ? { error: productError } : await context.supabase.rpc("set_member_access", { _user_id: data.user.id, _status: "active", _trainings: (products ?? []).map((t) => t.id) });
    if (accessError) {
      await supabaseAdmin.auth.admin.deleteUser(data.user.id);
      throw new Error("Não foi possível autorizar o aluno de teste.");
    }
    return { email, password };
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
