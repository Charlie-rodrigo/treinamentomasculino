import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/area")({ head: () => ({ meta: [{ title: "Área pessoal — Versão Lapidada" }] }), component: Area });

function Area() {
  const { profile } = useAuth();
  const { data = [], isLoading } = useQuery({ queryKey: ["trainings"], queryFn: async () => (await supabase.from("trainings").select("*").order("id", { ascending: false })).data ?? [] });
  return (
    <main className="page-container">
      <p className="eyebrow">Área pessoal</p>
      <h1 className="page-title mt-3">Bem-vindo{profile?.name ? `, ${profile.name.split(" ")[0]}` : ""}.</h1>
      <p className="mt-4 text-sm text-muted-foreground">A tua evolução continua aqui.</p>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {data.map((t, i) => <Link key={t.id} to="/treinamento/$id" params={{ id: t.id }} className="training-card"><div><p className="eyebrow">Área 0{i + 1}</p><h3>{t.title}</h3><p>{t.description}</p></div><span className="text-xs text-primary">Abrir treinamento →</span></Link>)}
      </div>
      {!isLoading && data.length === 0 && <p className="mt-10 text-sm text-muted-foreground">Ainda não tens treinamentos autorizados.</p>}
    </main>
  );
}
