import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PlayCircle } from "lucide-react";
import photo from "@/assets/rodrigo-charlie.asset.json";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/page-head";
import { toEmbedUrl } from "@/lib/video";
import { isCourseIntroduction } from "@/lib/course-lessons";

export const Route = createFileRoute("/_authenticated/treinamento/$id")({ head: ({ params }) => pageHead(params.id === "seducao" ? "Método Charlie" : params.id === "mentoria" ? "Mentoria" : "Desenvolvimento Masculino", "Módulos e aulas do teu produto autorizado, por Rodrigo Charlie."), component: Training });

function Training() {
  const { id } = Route.useParams();
  const { data, isLoading } = useQuery({ queryKey: ["training", id], queryFn: async () => {
    const { data: training } = await supabase.from("trainings").select("*").eq("id", id).maybeSingle();
    const { data: modules } = await supabase.from("modules").select("*, lessons(*)").eq("training_id", id).order("position");
    return { training, modules: modules ?? [] };
  } });
  if (isLoading) return <main className="page-container" />;
  if (!data?.training) return <main className="page-container"><h1 className="page-title">Treinamento não autorizado</h1></main>;
  const isCharlie = id === "seducao";
  const introductions = data.modules.flatMap((m) => m.lessons.filter((l) => isCourseIntroduction(id, l.position))).sort((a, b) => a.position - b.position);
  return (
    <main className="page-container">
      <Link to="/area" className="text-xs text-muted-foreground">← Os meus treinamentos</Link>
      {isCharlie && <img className="mt-6 mb-6 aspect-[16/9] w-full rounded-lg object-cover object-top" src={photo.url} alt="Rodrigo Charlie — Método Charlie" />}
      <h1 className="page-title mt-6">{isCharlie ? "MÉTODO CHARLIE" : data.training.title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">{isCharlie ? "Sedução Conquista" : data.training.description}</p>
      {introductions.map((lesson) => {
        const embed = toEmbedUrl(lesson.video_url);
        return <section key={lesson.id} className="mt-8">
          <h2 className="brand text-3xl break-words">{lesson.title}</h2>
          {embed && <div className="video-frame mt-4"><iframe src={embed} title={lesson.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="eager" referrerPolicy="strict-origin-when-cross-origin" /></div>}
          {lesson.description && <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted-foreground">{lesson.description}</p>}
        </section>;
      })}
      {data.modules.map((m, i) => {
        const lessons = m.lessons.filter((l) => !isCourseIntroduction(id, l.position)).sort((a, b) => a.position - b.position);
        return <section key={m.id} className="mt-12"><p className="eyebrow">Módulo 0{i + 1}</p><h2 className="brand mt-2 text-3xl">{m.title}</h2>
          <div className="mt-4">{lessons.length ? lessons.map((l) => <Link key={l.id} to="/aula/$id" params={{ id: l.id }} className="lesson-row group"><span className="lesson-number">{String(l.position).padStart(2, "0")}</span><span className="min-w-0 flex-1"><strong className="block break-words font-medium">{l.title || `Espaço de aula ${l.position}`}</strong>{l.description && <span className="block text-xs text-muted-foreground">{l.description}</span>}{!l.published && <span className="text-xs text-muted-foreground">Rascunho · apenas proprietário</span>}</span><PlayCircle className="shrink-0 text-primary" /></Link>) : <p className="py-5 text-sm text-muted-foreground">As aulas deste módulo estão em preparação.</p>}</div></section>;
      })}
    </main>
  );
}
