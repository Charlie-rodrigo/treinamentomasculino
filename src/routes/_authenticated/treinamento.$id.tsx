import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PlayCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/treinamento/$id")({ component: Training });

function Training() {
  const { id } = Route.useParams();
  const { data, isLoading } = useQuery({ queryKey: ["training", id], queryFn: async () => {
    const { data: training } = await supabase.from("trainings").select("*").eq("id", id).maybeSingle();
    const { data: modules } = await supabase.from("modules").select("*, lessons(*)").eq("training_id", id).order("position");
    return { training, modules: modules ?? [] };
  } });
  if (isLoading) return <main className="page-container" />;
  if (!data?.training) return <main className="page-container"><h1 className="page-title">Treinamento não autorizado</h1></main>;
  return (
    <main className="page-container">
      <Link to="/area" className="text-xs text-muted-foreground">← Os meus treinamentos</Link>
      <h1 className="page-title mt-6">{data.training.title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">{data.training.description}</p>
      {data.modules.map((m, i) => {
        const lessons = [...m.lessons].sort((a, b) => a.position - b.position);
        return <section key={m.id} className="mt-12"><p className="eyebrow">Módulo 0{i + 1}</p><h2 className="brand mt-2 text-3xl">{m.title}</h2>
          <div className="mt-4">{lessons.length ? lessons.map((l) => <Link key={l.id} to="/aula/$id" params={{ id: l.id }} className="lesson-row group"><span className="lesson-number">{String(l.position).padStart(2, "0")}</span><span className="min-w-0 flex-1"><strong className="block truncate font-medium">{l.title}</strong>{l.description && <span className="block truncate text-xs text-muted-foreground">{l.description}</span>}</span><PlayCircle className="shrink-0 text-primary" /></Link>) : <p className="py-5 text-sm text-muted-foreground">As aulas deste módulo estão em preparação.</p>}</div></section>;
      })}
    </main>
  );
}
