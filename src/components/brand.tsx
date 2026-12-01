import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 60 72" fill="none" aria-hidden="true">
      <path d="M30 2 56 21 30 70 4 21 30 2Z" stroke="currentColor" strokeWidth="1.6" />
      <path d="M4 21h52M18 21 30 2l12 19-12 49-12-49Z" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function SiteHeader({ signedIn, isAdmin }: { signedIn?: boolean; isAdmin?: boolean }) {
  return (
    <header className="site-header">
      <Link to="/" className="brand-lockup">
        <BrandMark />
        <span className="brand text-xl">VERSÃO<br />LAPIDADA</span>
      </Link>
      <nav className="header-nav">
        {signedIn ? (
          <>
            <Link to="/area" className="desktop-nav text-muted-foreground hover:text-foreground">Os meus treinamentos</Link>
            {isAdmin && <Link to="/admin" className="text-primary">Meu controlo</Link>}
            <button className="cursor-pointer text-muted-foreground hover:text-foreground" onClick={() => supabase.auth.signOut().then(() => (window.location.href = "/"))}>Sair</button>
          </>
        ) : (
          <>
            <span className="desktop-nav text-muted-foreground">Por Rodrigo Charlie</span>
            <Link to="/entrar" className="rounded border border-primary px-5 py-3 text-primary transition-colors hover:bg-primary hover:text-primary-foreground">Área de membros</Link>
          </>
        )}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <span className="brand text-sm text-foreground">NÃO NASCE PRONTO. TORNA-SE.</span>
      <span>© 2026 Versão Lapidada · Treinamento criado por Rodrigo Charlie</span>
    </footer>
  );
}
