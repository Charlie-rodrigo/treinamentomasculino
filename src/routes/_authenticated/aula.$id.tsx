import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toEmbedUrl } from "@/lib/video";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_authenticated/aula/$id")({ head: ({ params }) => pageHead(`Aula ${params.id.slice(0, 8)}`, "Vídeo e conteúdo privado do teu treinamento com Rodrigo Charlie."), component: Lesson });

function Lesson() {
  const { id } = Route.useParams();
  const { data, isLoading } = useQuery({ queryKey: ["lesson", id], queryFn: async () => (await supabase.from("lessons").select("*, modules(title, training_id)").eq("id", id).maybeSingle()).data });
  if (isLoading) return <main className="page-container" />;
  if (!data) return <main className="page-container"><h1 className="page-title">Aula indisponível</h1></main>;
  const embed = toEmbedUrl(data.video_url);
  return (
    <main className="page-container max-w-5xl">
      <Link to="/treinamento/$id" params={{ id: data.modules?.training_id ?? "" }} className="text-xs text-muted-foreground">← {data.modules?.title}</Link>
      <div className="mt-6">{embed ? <iframe className="video-player" src={embed} title={data.title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen /> : <div className="video-player grid place-items-center text-sm text-muted-foreground">Vídeo em preparação.</div>}</div>
      <p className="eyebrow mt-8">Aula {String(data.position).padStart(2, "0")}</p>
      <h1 className="page-title mt-3 break-words">{data.title || `Espaço de aula ${data.position}`}</h1>
      {data.description && <p className="mt-5 max-w-2xl whitespace-pre-line text-sm leading-7 text-muted-foreground">{data.description}</p>}
    </main>
  );
}
