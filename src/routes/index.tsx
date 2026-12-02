import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import photo from "@/assets/rodrigo-charlie.asset.json";
import { SiteFooter, SiteHeader } from "@/components/brand";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [...pageHead("Seja um sem limites", "Treinamento exclusivo de desenvolvimento masculino, sedução, comunicação e presença por Rodrigo Charlie.").meta, { property: "og:image", content: photo.url }, { name: "twitter:image", content: photo.url }] }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="hero">
          <img className="hero-photo" src={photo.url} alt="Rodrigo Charlie" width={1086} height={1448} fetchPriority="high" />
          <div className="hero-content">
            <p className="eyebrow">Plataforma exclusiva · Desenvolvimento masculino</p>
            <h1 className="hero-title">SEJA UM<br /><span>SEM LIMITES</span></h1>
            <p className="brand mb-4 text-2xl">VERSÃO LAPIDADA</p>
            <p className="hero-description">Um ambiente de transformação para homens que querem dominar a comunicação, elevar a presença e conquistar com autenticidade.</p>
            <Link to="/entrar" className="mt-8 inline-flex items-center gap-4 rounded bg-primary px-6 py-4 text-xs font-bold text-primary-foreground transition-transform hover:translate-x-1">ENTRAR NO TREINAMENTO <ArrowRight size={16} /></Link>
          </div>
          <div className="hero-signature"><span className="eyebrow">Criador e mentor</span><strong>RODRIGO CHARLIE</strong></div>
          <p className="hero-caption">ATUALIZE A MELHOR VERSÃO DE SI MESMO.</p>
        </section>
        <section className="training-section">
          <div className="mb-8 flex items-end justify-between gap-6"><div><p className="eyebrow">O treinamento</p><h2 className="page-title mt-3">Duas áreas.<br />Uma nova versão.</h2></div><p className="hidden max-w-xs text-sm leading-7 text-muted-foreground sm:block">Acesso privado e autorizado para cada membro.</p></div>
          <div className="grid gap-4 md:grid-cols-2">
            <article className="training-card"><img className="training-card-photo" src={photo.url} alt="Rodrigo Charlie — Método Charlie" loading="lazy" /><div><p className="eyebrow">Área 01</p><h3>MÉTODO<br />CHARLIE</h3><p className="training-card-subtitle">Sedução &amp; Conquista</p><p className="training-card-description">Atrair, conquistar, conectar-se, apaixonar e seduzir uma mulher.</p></div><span className="text-xs text-primary">Acesso exclusivo para membros</span></article>
            <article className="training-card"><svg className="abstract-lapidado" viewBox="0 0 60 72" fill="none" aria-hidden="true"><path d="M30 2 56 21 30 70 4 21 30 2ZM4 21h52M18 21 30 2l12 19-12 49-12-49Z" stroke="currentColor" /></svg><div><p className="eyebrow">Área 02</p><h3>DESENVOLVIMENTO<br />MASCULINO</h3><p className="training-card-description">Como te tornares a melhor versão de ti mesmo: com presença magnética, autenticidade e confiança para conquistares admiração, respeito e seres desejado.</p></div><span className="text-xs text-primary">2 módulos · 17 aulas</span></article>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
