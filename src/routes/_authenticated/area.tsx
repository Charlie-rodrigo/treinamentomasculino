import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import photo from "@/assets/rodrigo-charlie.asset.json";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_authenticated/area")({ head: () => pageHead("Área pessoal", "Os teus cursos, mentoria e treinamentos autorizados."), component: Area });

function Area() {
  const { profile } = useAuth();
  const { data = [], isLoading } = useQuery({ queryKey: ["trainings"], queryFn: async () => (await supabase.from("trainings").select("*").order("id", { ascending: false })).data ?? [] });
  return (
    <main className="page-container">
      <p className="eyebrow">Área pessoal</p>
      <h1 className="page-title mt-3">Bem-vindo{profile?.name ? `, ${profile.name.split(" ")[0]}` : ""}.</h1>
      <p className="mt-4 text-sm text-muted-foreground">A tua evolução continua aqui.</p>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {data.map((t) => <Link key={t.id} to="/treinamento/$id" params={{ id: t.id }} className="training-card">
          {t.id === "seducao" && <img className="training-card-photo" src={photo.url} alt="Rodrigo Charlie — Método Charlie" loading="lazy" />}
          <div><p className="eyebrow">{t.category === "mentorship" ? "Mentoria exclusiva" : t.category === "training" ? "Novo treinamento · Versão Lapidada" : "Curso completo"}</p><h3>{t.id === "seducao" ? "MÉTODO CHARLIE" : t.title}</h3>{t.id === "seducao" ? <p className="training-card-subtitle">Sedução &amp; Conquista</p> : null}<p className={t.id === "seducao" || t.title?.toLowerCase().includes("desenvolvimento masculino") ? "training-card-description" : ""}>{t.id === "seducao" ? "Atrair, conquistar, conectar-se, apaixonar e seduzir uma mulher." : t.title?.toLowerCase().includes("desenvolvimento masculino") ? "Como te tornares a melhor versão de ti mesmo: com presença magnética, autenticidade e confiança para conquistares admiração, respeito e seres desejado." : t.description}</p></div><span className="text-xs text-primary">Abrir {t.category === "mentorship" ? "mentoria" : "treinamento"} →</span></Link>)}
      </div>
      {!isLoading && data.length === 0 && <p className="mt-10 text-sm text-muted-foreground">Ainda não tens treinamentos autorizados.</p>}
    </main>
  );
}
