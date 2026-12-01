import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { createMember, listMembers, removeMember, updateMemberAccess } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin")({ head: () => ({ meta: [{ title: "Meu controlo — Versão Lapidada" }] }), component: Admin });
type T = "seducao" | "desenvolvimento";
const labels: Record<string, string> = { active: "Activa", suspended: "Suspensa", blocked: "Bloqueada" };

function Admin() {
  const { isAdmin, loading } = useAuth();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const list = useServerFn(listMembers), create = useServerFn(createMember), update = useServerFn(updateMemberAccess), remove = useServerFn(removeMember);
  const members = useQuery({ queryKey: ["members"], queryFn: () => list(), enabled: isAdmin });
  const lessons = useQuery({ queryKey: ["admin-lessons"], enabled: isAdmin, queryFn: async () => (await supabase.from("modules").select("id,title,training_id,position,lessons(*)").order("training_id").order("position")).data ?? [] });
  const done = { onSuccess: () => { setError(""); qc.invalidateQueries({ queryKey: ["members"] }); }, onError: (e: Error) => setError(e.message) };
  const createM = useMutation({ mutationFn: create, ...done });
  const updateM = useMutation({ mutationFn: update, ...done });
  const removeM = useMutation({ mutationFn: remove, ...done });
  const saveLesson = useMutation({ mutationFn: async (l: { id?: string; module_id: string; position: number; title: string; description: string; video_url: string; published: boolean }) => {
    const { error: e } = l.id ? await supabase.from("lessons").update(l).eq("id", l.id) : await supabase.from("lessons").insert(l);
    if (e) throw new Error("Não foi possível guardar a aula.");
  }, onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-lessons"] }); qc.invalidateQueries({ queryKey: ["training"] }); }, onError: (e: Error) => setError(e.message) });

  if (loading) return null;
  if (!isAdmin) return <Navigate to="/area" />;
  const all = members.data ?? [];
  const filtered = all.filter((m) => `${m.name} ${m.email}`.toLowerCase().includes(search.toLowerCase()));

  function addMember(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget); const form = e.currentTarget;
    createM.mutate({ data: { name: String(f.get("name")), email: String(f.get("email")), whatsapp: String(f.get("whatsapp")), password: String(f.get("password")), trainings: f.getAll("trainings") as T[] } }, { onSuccess: () => form.reset() });
  }
  return (
    <main className="page-container">
      <p className="eyebrow">Privado · Rodrigo Charlie</p><h1 className="page-title mt-3">Meu controlo</h1>
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Membros", all.length], ["Activos", all.filter((m) => m.status === "active").length], ["Suspensos", all.filter((m) => m.status === "suspended").length], ["Bloqueados", all.filter((m) => m.status === "blocked").length]].map(([l, n]) => <div key={l} className="border border-border bg-surface p-5"><p className="text-xs text-muted-foreground">{l}</p><p className="brand mt-2 text-4xl">{n}</p></div>)}
      </div>
      <section className="mt-12"><h2 className="brand text-3xl">Adicionar membro</h2>
        <form onSubmit={addMember} className="mt-5 grid gap-4 md:grid-cols-4">
          <label className="field">Nome<input name="name" required minLength={2} /></label><label className="field">E-mail<input name="email" type="email" required /></label><label className="field">WhatsApp<input name="whatsapp" type="tel" /></label><label className="field">Palavra-passe inicial<input name="password" type="password" minLength={8} required /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="trainings" value="seducao" defaultChecked /> Sedução & Conquista</label><label className="flex items-center gap-2 text-sm"><input type="checkbox" name="trainings" value="desenvolvimento" defaultChecked /> Desenvolvimento Masculino</label>
          <Button disabled={createM.isPending} className="md:col-start-4">Adicionar membro</Button>
        </form></section>
      <section className="mt-12"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><h2 className="brand text-3xl">Alunos</h2><input className="search-field sm:max-w-sm" placeholder="Pesquisar por nome ou e-mail" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <div className="mt-5 overflow-x-auto"><table className="member-table min-w-[900px]"><thead><tr><th>Membro</th><th>WhatsApp</th><th>Registo</th><th>Estado</th><th>Acesso</th><th></th></tr></thead><tbody>
          {filtered.map((m) => { const set = (status: string, trainings: string[] = m.trainings) => updateM.mutate({ data: { userId: m.id, status: status as "active", trainings: trainings as T[] } });
            return <tr key={m.id}><td><strong className="block font-medium">{m.name || "Sem nome"}{m.isAdmin && " · Admin"}</strong><span className="text-muted-foreground">{m.email}</span></td><td>{m.whatsapp || "—"}</td><td>{new Date(m.created_at).toLocaleDateString("pt-PT")}</td>
              <td><select aria-label={`Estado de ${m.email}`} className="search-field py-2" value={m.status} onChange={(e) => set(e.target.value)}>{Object.entries(labels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></td>
              <td>{(["seducao", "desenvolvimento"] as T[]).map((t) => <label key={t} className="mr-3 inline-flex items-center gap-1"><input type="checkbox" checked={m.trainings.includes(t)} onChange={(e) => set(m.status, e.target.checked ? [...m.trainings, t] : m.trainings.filter((x) => x !== t))} />{t === "seducao" ? "Sedução" : "Desenv."}</label>)}</td>
              <td>{!m.isAdmin && <Button variant="ghost" size="sm" className="text-destructive" onClick={() => confirm(`Remover ${m.email}?`) && removeM.mutate({ data: { userId: m.id } })}>Remover</Button>}</td></tr>; })}
        </tbody></table></div></section>
      <section className="mt-12"><h2 className="brand text-3xl">Aulas e vídeos</h2><p className="mt-2 text-sm text-muted-foreground">Cola o link do vídeo (Google Drive partilhado, YouTube ou Vimeo), define o título e publica.</p>
        {(lessons.data ?? []).map((mod) => { const ls = [...mod.lessons].sort((a, b) => a.position - b.position);
          return <div key={mod.id} className="mt-8"><p className="eyebrow">{mod.training_id === "seducao" ? "Sedução & Conquista" : "Desenvolvimento Masculino"}</p><h3 className="brand mt-1 text-2xl">{mod.title}</h3>
            {ls.map((l) => <LessonEditor key={l.id} lesson={l} onSave={(v) => saveLesson.mutate({ ...l, ...v })} />)}
            <Button variant="outline" className="mt-4" onClick={() => saveLesson.mutate({ module_id: mod.id, position: (ls.at(-1)?.position ?? 0) + 1, title: "", description: "", video_url: "", published: false })}>Adicionar espaço de aula</Button></div>; })}
      </section>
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
