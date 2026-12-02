import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { createMember, createTestStudent, listMembers, removeMember, updateMemberAccess } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/page-head";
import { memberStatus } from "@/lib/member-validation";
import type { z } from "zod";

export const Route = createFileRoute("/_authenticated/admin")({ head: () => pageHead("Meu controlo", "Administração privada de membros, acessos, cursos e aulas de Rodrigo Charlie."), component: Admin });
type Status = z.infer<typeof memberStatus>;
const labels: Record<Status, string> = { pending: "Pendente", active: "Activa", suspended: "Suspensa", blocked: "Bloqueada", rejected: "Recusada" };

function Admin() {
  const { isAdmin, loading } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [section, setSection] = useState<"members" | "lessons">("members");
  const [statusFilter, setStatusFilter] = useState("all");
  const [testAccount, setTestAccount] = useState<{ email: string; password: string } | null>(null);
  const [success, setSuccess] = useState("");
  const [createdCredentials, setCreatedCredentials] = useState<{ email: string; password: string } | null>(null);
  const list = useServerFn(listMembers), create = useServerFn(createMember), update = useServerFn(updateMemberAccess), remove = useServerFn(removeMember);
  const createTest = useServerFn(createTestStudent);
  const products = useQuery({ queryKey: ["admin-products"], enabled: isAdmin, queryFn: async () => {
    const { data, error } = await supabase.from("trainings").select("*").order("id");
    if (error) throw new Error("Não foi possível carregar os produtos.");
    return data;
  } });
  const members = useQuery({ queryKey: ["members"], queryFn: () => list(), enabled: isAdmin });
  const lessons = useQuery({ queryKey: ["admin-lessons"], enabled: isAdmin, queryFn: async () => {
    const { data, error } = await supabase.from("modules").select("id,title,training_id,position,lessons(*)").order("training_id").order("position");
    if (error) throw new Error("Não foi possível carregar as aulas.");
    return data ?? [];
  } });
  const done = { onSuccess: () => { setError(""); setSuccess("Alteração guardada."); qc.invalidateQueries({ queryKey: ["members"] }); }, onError: (e: Error) => setError(e.message) };
  const createM = useMutation({ mutationFn: create, ...done });
  const updateM = useMutation({ mutationFn: update, ...done });
  const removeM = useMutation({ mutationFn: remove, ...done });
  const testM = useMutation({ mutationFn: () => createTest(), onSuccess: (data) => { setTestAccount(data); qc.invalidateQueries({ queryKey: ["members"] }); }, onError: (e: Error) => setError(e.message) });
  const saveLesson = useMutation({ mutationFn: async (l: { id?: string; module_id: string; position: number; title: string; description: string; video_url: string; published: boolean }) => {
    const { error: e } = l.id ? await supabase.from("lessons").update(l).eq("id", l.id) : await supabase.from("lessons").insert(l);
    if (e) throw new Error("Não foi possível guardar a aula.");
  }, onSuccess: () => { setSuccess("Aula guardada."); setError(""); qc.invalidateQueries({ queryKey: ["admin-lessons"] }); qc.invalidateQueries({ queryKey: ["training"] }); qc.invalidateQueries({ queryKey: ["lesson"] }); }, onError: (e: Error) => setError(e.message) });

  if (loading) return null;
  if (!isAdmin) return <Navigate to="/area" />;
  const all = members.data ?? [];
  const filtered = all.filter((m) => `${m.name} ${m.email}`.toLowerCase().includes(search.toLowerCase()) && (statusFilter === "all" || m.status === statusFilter));
  const busy = updateM.isPending || removeM.isPending;
  async function enterTest() {
    if (!testAccount) return;
    const credentials = testAccount;
    setTestAccount(null);
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    const { error } = await supabase.auth.signInWithPassword(credentials);
    if (error) { setError("Não foi possível entrar na conta de teste."); return; }
    await navigate({ to: "/area", replace: true });
  }

  function addMember(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget); const form = e.currentTarget;
    const credentials = { email: String(f.get("email")).trim(), password: String(f.get("password")) };
    setCreatedCredentials(null);
    createM.mutate({ data: { name: String(f.get("name")), email: credentials.email, whatsapp: String(f.get("whatsapp")), password: credentials.password, trainings: f.getAll("trainings").map(String) } }, { onSuccess: () => { setCreatedCredentials(credentials); setSuccess("Membro criado e acesso activado. Entrega-lhe estas credenciais."); form.reset(); } });
  }
  return (
    <main className="page-container">
      <p className="eyebrow">Proprietário · Rodrigo Charlie</p><h1 className="page-title mt-3">Meu controlo</h1>
      {(error || members.error || lessons.error || products.error) && <p role="alert" className="mt-4 text-sm text-destructive">{error || members.error?.message || lessons.error?.message || products.error?.message}</p>}
      {success && <p role="status" className="mt-4 text-sm text-success">{success}</p>}
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-6">
        {[["Membros", all.length], ["Pendentes", all.filter((m) => m.status === "pending").length], ["Activos", all.filter((m) => m.status === "active").length], ["Suspensos", all.filter((m) => m.status === "suspended").length], ["Bloqueados", all.filter((m) => m.status === "blocked").length], ["Recusados", all.filter((m) => m.status === "rejected").length]].map(([l, n]) => <div key={l} className="border border-border bg-surface p-5"><p className="text-xs text-muted-foreground">{l}</p><p className="brand mt-2 text-4xl">{n}</p></div>)}
      </div>
      <nav className="mt-8 flex gap-3 border-b border-border pb-4" aria-label="Administração"><Button variant={section === "members" ? "default" : "ghost"} onClick={() => setSection("members")}>Membros</Button><Button variant={section === "lessons" ? "default" : "ghost"} onClick={() => setSection("lessons")}>Produtos e aulas</Button></nav>
      {section === "members" && <>
      <section className="mt-12"><h2 className="brand text-3xl">Adicionar membro</h2>
        <form onSubmit={addMember} className="mt-5 grid gap-4 md:grid-cols-4">
          <label className="field">Nome<input name="name" required minLength={2} /></label><label className="field">E-mail<input name="email" type="email" required /></label><label className="field">WhatsApp<input name="whatsapp" type="tel" /></label><label className="field">Palavra-passe inicial<input name="password" type="password" minLength={8} required /></label>
          {(products.data ?? []).map((t) => <label key={t.id} className="flex items-center gap-2 text-sm"><input type="checkbox" name="trainings" value={t.id} />{t.title}</label>)}
          <Button disabled={createM.isPending} className="md:col-start-4">{createM.isPending ? "A criar acesso…" : "Criar acesso do membro"}</Button>
        </form>
        {createdCredentials && <div className="mt-5 max-w-2xl border border-primary/40 bg-surface p-5"><p className="eyebrow">Acesso criado · Entregar ao membro</p><p className="mt-3 text-sm text-muted-foreground">E-mail de entrada</p><p className="font-medium">{createdCredentials.email}</p><p className="mt-3 text-sm text-muted-foreground">Palavra-passe inicial</p><p className="font-medium break-all">{createdCredentials.password}</p><Button className="mt-4" variant="outline" onClick={() => navigator.clipboard.writeText(`E-mail: ${createdCredentials.email}\nPalavra-passe: ${createdCredentials.password}`)}>Copiar credenciais</Button></div>}
        </section>
      <section className="mt-12"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><h2 className="brand text-3xl">Alunos</h2><select className="search-field sm:max-w-44" aria-label="Filtrar por estado" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="all">Todos os estados</option>{Object.entries(labels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select><input className="search-field sm:max-w-sm" aria-label="Pesquisar membros" placeholder="Pesquisar por nome ou e-mail" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        {members.isLoading && <p className="mt-5 text-sm text-muted-foreground">A carregar membros…</p>}
        <div className="mt-5 overflow-x-auto"><table className="member-table min-w-[1000px]"><thead><tr><th>Membro</th><th>WhatsApp</th><th>Registo</th><th>Última entrada</th><th>Estado</th><th>Acesso</th><th></th></tr></thead><tbody>
          {filtered.map((m) => { const set = (status: string, trainings: string[] = m.trainings) => updateM.mutate({ data: { userId: m.id, status: memberStatus.parse(status), trainings } });
            return <tr key={m.id}><td><strong className="block font-medium">{m.name || "Sem nome"}{m.isAdmin && " · Admin"}</strong><span className="text-muted-foreground">{m.email}</span></td><td>{m.whatsapp || "—"}</td><td>{new Date(m.created_at).toLocaleDateString("pt-PT")}</td>
              <td>{m.lastSignIn ? new Date(m.lastSignIn).toLocaleString("pt-PT") : "Ainda não entrou"}</td>
              <td><select disabled={m.isAdmin || busy} aria-label={`Estado de ${m.email}`} className="search-field py-2" value={m.status} onChange={(e) => set(e.target.value)}>{Object.entries(labels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>{m.status === "pending" && <div className="mt-2 flex gap-2"><Button size="sm" disabled={busy} onClick={() => set("active")}>Aceitar</Button><Button variant="outline" size="sm" disabled={busy} onClick={() => set("rejected")}>Recusar</Button></div>}</td>
              <td>{(products.data ?? []).map((t) => <label key={t.id} className="mb-2 mr-3 flex items-center gap-2"><input disabled={busy} type="checkbox" checked={m.trainings.includes(t.id)} onChange={(e) => set(m.status, e.target.checked ? [...m.trainings, t.id] : m.trainings.filter((x) => x !== t.id))} />{t.title}</label>)}</td>
              <td>{!m.isAdmin && <Button variant="ghost" size="sm" disabled={busy} className="text-destructive" onClick={() => confirm(`Remover ${m.email}?`) && removeM.mutate({ data: { userId: m.id } })}>Eliminar</Button>}</td></tr>; })}
        </tbody></table></div>{!members.isLoading && filtered.length === 0 && <p className="mt-5 text-sm text-muted-foreground">Nenhum membro encontrado.</p>}</section>
      <section className="mt-12 border-t border-border pt-8"><h2 className="brand text-3xl">Aluno de teste</h2>
        {!testAccount ? <Button variant="outline" className="mt-5" disabled={testM.isPending} onClick={() => testM.mutate()}>Criar conta de aluno de teste</Button> : <div className="mt-5 grid max-w-lg gap-4">
          <label className="field">E-mail do aluno de teste<input readOnly value={testAccount.email} /></label>
          <label className="field">Palavra-passe de teste<input readOnly type="password" value={testAccount.password} /></label>
          <Button onClick={enterTest}>Entrar como aluno de teste</Button>
        </div>}
      </section></>}
      {section === "lessons" && <section className="mt-12"><h2 className="brand text-3xl">Produtos e aulas</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">{(products.data ?? []).map((t) => { const mods = (lessons.data ?? []).filter((m) => m.training_id === t.id); const allLessons = mods.flatMap((m) => m.lessons); return <div key={t.id} className="border border-border bg-surface p-5"><p className="eyebrow">{t.category === "mentorship" ? "Mentoria" : t.category === "training" ? "Novo treinamento" : "Curso actual"}</p><h3 className="brand mt-3 text-2xl">{t.title}</h3><p className="mt-4 text-xs text-muted-foreground">{mods.length} módulos · {allLessons.filter((l) => l.published).length} publicadas · {allLessons.filter((l) => !l.published).length} rascunhos</p></div>; })}</div>
        {(lessons.data ?? []).map((mod) => { const ls = [...mod.lessons].sort((a, b) => a.position - b.position);
          return <div key={mod.id} className="mt-8"><p className="eyebrow">{products.data?.find((t) => t.id === mod.training_id)?.title}</p><h3 className="brand mt-1 text-2xl">{mod.title}</h3>
            {ls.map((l) => <LessonEditor key={l.id} lesson={l} onSave={(v) => saveLesson.mutate({ ...l, ...v })} />)}
            <Button variant="outline" className="mt-4" onClick={() => saveLesson.mutate({ module_id: mod.id, position: (ls.at(-1)?.position ?? 0) + 1, title: "", description: "", video_url: "", published: false })}>Adicionar espaço de aula</Button></div>; })}
      </section>}
    </main>
  );
}

function LessonEditor({ lesson, onSave }: { lesson: { position: number; title: string; description: string; video_url: string; published: boolean }; onSave: (v: { title: string; description: string; video_url: string; published: boolean }) => void }) {
  const [v, setV] = useState({ title: lesson.title, description: lesson.description, video_url: lesson.video_url, published: lesson.published });
  return <div className="grid gap-3 border-b border-border py-4 md:grid-cols-[40px_1fr_1fr_1.4fr_auto_auto] md:items-end">
    <span className="lesson-number">{String(lesson.position).padStart(2, "0")}</span>
    <label className="field">Título<input value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} /></label>
    <label className="field">Descrição<input value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} /></label>
    <label className="field">Link do vídeo<input value={v.video_url} onChange={(e) => setV({ ...v, video_url: e.target.value })} /></label>
    <label className="flex items-center gap-2 pb-3 text-sm"><input type="checkbox" checked={v.published} disabled={!v.title.trim()} onChange={(e) => setV({ ...v, published: e.target.checked })} />Publicada</label>
    <Button onClick={() => onSave(v)}>Guardar</Button>
  </div>;
}
