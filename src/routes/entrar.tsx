import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/entrar")({
  head: () => pageHead("Entrar", "Acesso seguro à área de membros e à administração de Rodrigo Charlie."),
  component: SignIn,
});

function SignIn() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "reset">("login");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { supabase.auth.getUser().then(async ({ data }) => {
    if (!data.user) return;
    const { data: admin } = await supabase.rpc("is_active_admin");
    navigate({ to: admin ? "/admin" : "/area" });
  }); }, [navigate]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage("");
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim(); const password = String(f.get("password"));
    if (mode === "reset") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/definir-palavra-passe" });
      setMessage(error ? "Não foi possível enviar o link. Tenta novamente dentro de alguns minutos." : "Se existe uma conta com este e-mail, receberás um link seguro para definir a palavra-passe. Verifica também o spam.");
    } else if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage("Não foi possível entrar. Verifica a palavra-passe e confirma o convite ou o e-mail de registo."); else {
        const { data: admin } = await supabase.rpc("is_active_admin");
        navigate({ to: admin ? "/admin" : "/area" });
      }
    }
    setBusy(false);
  }

  return (
    <div className="min-h-screen"><SiteHeader />
      <main className="page-container"><div className="auth-panel">
        <p className="eyebrow">Área privada</p>
        <h1 className="page-title mt-3">{mode === "login" ? "Entrar no treinamento" : "Recuperar acesso"}</h1>
        <form onSubmit={submit} className="mt-8 flex flex-col gap-5">
          <label className="field">E-mail<input name="email" required type="email" autoComplete="email" /></label>
          {mode !== "reset" && <label className="field">Palavra-passe<input name="password" required type="password" minLength={8} maxLength={72} autoComplete="current-password" /></label>}
          {message && <p role="status" className="text-sm text-primary">{message}</p>}
          <Button disabled={busy} size="lg" className="h-12">{mode === "login" ? "Entrar" : "Enviar link seguro"}</Button>
        </form>
        <div className="mt-5 flex flex-col items-start gap-2">
          {mode === "login" && <Button variant="link" className="h-auto whitespace-normal p-0 text-left" onClick={() => { setMode("reset"); setMessage(""); }}>Definir ou recuperar palavra-passe</Button>}
          {mode === "login" && <p className="text-sm text-muted-foreground">O acesso é criado exclusivamente pelo administrador. Solicita-lhe as tuas credenciais de entrada.</p>}
          {mode === "reset" && <Button variant="link" className="h-auto whitespace-normal p-0 text-left text-muted-foreground" onClick={() => { setMode("login"); setMessage(""); }}>Voltar ao início de sessão</Button>}
        </div>
      </div></main>
    </div>
  );
}
