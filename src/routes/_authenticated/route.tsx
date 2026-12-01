import { createFileRoute, Navigate, Outlet } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { SiteHeader } from "@/components/brand";

export const Route = createFileRoute("/_authenticated")({ ssr: false, component: Guard });

function Guard() {
  const { user, profile, isAdmin, loading } = useAuth();
  if (loading) return <div className="min-h-screen" />;
  if (!user) return <Navigate to="/entrar" />;
  if (profile?.status !== "active") {
    const text = profile?.status === "suspended" ? "O teu acesso está suspenso." : "O teu acesso aguarda autorização ou está bloqueado.";
    return <div className="min-h-screen"><SiteHeader signedIn /><main className="page-container"><div className="auth-panel"><p className="eyebrow">Acesso privado</p><h1 className="page-title mt-3">Acesso não disponível</h1><p className="mt-5 text-sm leading-7 text-muted-foreground">{text} Fala com Rodrigo Charlie para mais informação.</p></div></main></div>;
  }
  return <div className="min-h-screen"><SiteHeader signedIn isAdmin={isAdmin} /><Outlet /></div>;
}
