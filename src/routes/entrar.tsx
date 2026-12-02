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
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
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
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/entrar", data: { name: String(f.get("name")).trim(), whatsapp: String(f.get("whatsapp")).trim() } } });
      setMessage(error ? "Não foi possível criar a conta. Verifica os dados." : "Confirma o teu e-mail. Depois, o acesso será liberado pelo administrador.");
    }
    setBusy(false);
  }

  return (
    <div className="min-h-screen"><SiteHeader />
      <main className="page-container"><div className="auth-panel">
        <p className="eyebrow">Área privada</p>
        <h1 className="page-title mt-3">{mode === "login" ? "Entrar no treinamento" : mode === "reset" ? "Recuperar acesso" : "Pedir acesso"}</h1>
        <form onSubmit={submit} className="mt-8 flex flex-col gap-5">
          {mode === "signup" && <><label className="field">Nome<input name="name" required minLength={2} maxLength={100} autoComplete="name" /></label><label className="field">WhatsApp<input name="whatsapp" required maxLength={30} type="tel" autoComplete="tel" /></label></>}
          <label className="field">E-mail<input name="email" required type="email" autoComplete="email" /></label>
          {mode !== "reset" && <label className="field">Palavra-passe<input name="password" required type="password" minLength={8} maxLength={72} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>}
          {message && <p role="status" className="text-sm text-primary">{message}</p>}
          <Button disabled={busy} size="lg" className="h-12">{mode === "login" ? "Entrar" : mode === "reset" ? "Enviar link seguro" : "Criar conta"}</Button>
        </form>
        <div className="mt-5 flex flex-col items-start gap-2">
          {mode === "login" && <Button variant="link" className="h-auto whitespace-normal p-0 text-left" onClick={() => { setMode("reset"); setMessage(""); }}>Definir ou recuperar palavra-passe</Button>}
          <Button variant="link" className="h-auto whitespace-normal p-0 text-left text-muted-foreground" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMessage(""); }}>{mode === "login" ? "Ainda não tens conta? Pedir acesso" : "Já tens conta? Entrar"}</Button>
        </div>
      </div></main>
    </div>
  );
}
