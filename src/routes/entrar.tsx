import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/brand";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/entrar")({
  head: () => ({ meta: [{ title: "Entrar — Versão Lapidada" }, { name: "robots", content: "noindex" }] }),
  component: SignIn,
});

function SignIn() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { supabase.auth.getUser().then(({ data }) => data.user && navigate({ to: "/area" })); }, [navigate]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage("");
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim(); const password = String(f.get("password"));
    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage("E-mail ou palavra-passe incorrectos."); else navigate({ to: "/area" });
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/area", data: { name: String(f.get("name")).trim(), whatsapp: String(f.get("whatsapp")).trim() } } });
      setMessage(error ? "Não foi possível criar a conta. Verifica os dados." : "Confirma o teu e-mail. Depois, o acesso será liberado pelo administrador.");
    }
    setBusy(false);
  }

  return (
    <div className="min-h-screen"><SiteHeader />
      <main className="page-container"><div className="auth-panel">
        <p className="eyebrow">Área privada</p>
        <h1 className="page-title mt-3">{mode === "login" ? "Entrar no treinamento" : "Pedir acesso"}</h1>
        <form onSubmit={submit} className="mt-8 flex flex-col gap-5">
          {mode === "signup" && <><label className="field">Nome<input name="name" required minLength={2} maxLength={100} autoComplete="name" /></label><label className="field">WhatsApp<input name="whatsapp" required maxLength={30} type="tel" autoComplete="tel" /></label></>}
          <label className="field">E-mail<input name="email" required type="email" autoComplete="email" /></label>
          <label className="field">Palavra-passe<input name="password" required type="password" minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
          {message && <p role="status" className="text-sm text-primary">{message}</p>}
          <Button disabled={busy} size="lg" className="h-12">{mode === "login" ? "Entrar" : "Criar conta"}</Button>
        </form>
        <button className="mt-6 cursor-pointer text-sm text-muted-foreground hover:text-foreground" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMessage(""); }}>{mode === "login" ? "Ainda não tens conta? Pedir acesso" : "Já tens conta? Entrar"}</button>
      </div></main>
    </div>
  );
}
