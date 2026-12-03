import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_authenticated/area")({
  head: () => pageHead("Área pessoal", "Os teus treinamentos autorizados."),
  component: Area,
});

const trainingImages = {
  seducao: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1400&q=85",
  desenvolvimento: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1400&q=85",
};

function Area() {
  const { profile } = useAuth();
  const { data = [], isLoading } = useQuery({
    queryKey: ["trainings"],
    queryFn: async () =>
      (await supabase.from("trainings").select("*").order("id", { ascending: false })).data ?? [],
  });

  // A página de entrada apresenta apenas os dois treinamentos principais.
  // A antiga opção de mentoria/acompanhamento exclusivo deixa de ser apresentada.
  const trainings = data
    .filter((t) => t.category !== "mentorship")
    .filter((t) => t.id === "seducao" || t.title?.toLowerCase().includes("desenvolvimento masculino"))
    .sort((a, b) => (a.id === "seducao" ? -1 : b.id === "seducao" ? 1 : 0));

  return (
    <main className="page-container">
      <p className="eyebrow">Área pessoal</p>
      <h1 className="page-title mt-3">Bem-vindo{profile?.name ? `, ${profile.name.split(" ")[0]}` : ""}.</h1>
      <p className="mt-4 text-sm text-muted-foreground">A tua evolução continua aqui. Escolhe o próximo passo.</p>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {trainings.map((t) => {
          const isSeduction = t.id === "seducao";
          return (
            <Link key={t.id} to="/treinamento/$id" params={{ id: t.id }} className="training-card">
              <img
                className="training-card-photo"
                src={isSeduction ? trainingImages.seducao : trainingImages.desenvolvimento}
                alt={isSeduction ? "Casal num momento de ligação e cumplicidade" : "Espaço de treino e desenvolvimento físico"}
                loading="lazy"
              />
              <div>
                <p className="eyebrow">{isSeduction ? "Área 01" : "Área 02"}</p>
                <h3>{isSeduction ? "SEDUÇÃO & CONQUISTA" : "DESENVOLVIMENTO MASCULINO"}</h3>
                {isSeduction ? (
                  <p className="training-card-description">Domina a aproximação, cria ligação, conquista com confiança e desenvolve as tuas capacidades sociais.</p>
                ) : (
                  <p className="training-card-description">A evolução começa com a tua nova versão. Desenvolve a mente, o corpo, a postura, a disciplina e o propósito.</p>
                )}
              </div>
              <span className="text-xs text-primary">Entrar no treinamento →</span>
            </Link>
          );
        })}
      </div>

      {!isLoading && trainings.length === 0 && (
        <p className="mt-10 text-sm text-muted-foreground">Ainda não tens treinamentos autorizados.</p>
      )}
    </main>
  );
}
