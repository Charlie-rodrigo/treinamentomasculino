import { Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 60 72" fill="none" aria-hidden="true">
      <path d="M30 2 56 21 30 70 4 21 30 2Z" stroke="currentColor" strokeWidth="1.6" />
      <path d="M4 21h52M18 21 30 2l12 19-12 49-12-49Z" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function SiteHeader({ signedIn, isAdmin }: { signedIn?: boolean; isAdmin?: boolean }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const hasSession = signedIn ?? Boolean(auth.user);
  const owner = isAdmin ?? auth.isAdmin;
  async function signOut() {
    await queryClient.cancelQueries(); queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/entrar", replace: true });
  }
  return (
    <header className="site-header">
      <Link to="/" className="brand-lockup">
        <BrandMark />
        <span className="brand text-xl">VERSÃO<br />LAPIDADA</span>
      </Link>
      <nav className="header-nav">
        {hasSession ? (
          <>
            <Link to="/area" className="desktop-nav text-muted-foreground hover:text-foreground">Os meus treinamentos</Link>
            {owner && <Link to="/admin" className="text-primary">Meu controlo</Link>}
            <Button variant="ghost" size="sm" onClick={signOut}>Sair</Button>
          </>
        ) : (
          <>
            <span className="desktop-nav text-muted-foreground">Por Rodrigo Charlie</span>
            <Button asChild variant="outline"><Link to="/entrar">Área de membros</Link></Button>
          </>
        )}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <span className="brand text-sm text-foreground">ESTÁ NA HORA DE TE TORNAres A VERSÃO QUE DEIXA MARCA.</span>
      <span>© 2026 Versão Lapidada · Treinamento criado por Rodrigo Charlie</span>
    </footer>
  );
}
