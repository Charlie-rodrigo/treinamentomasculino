import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/definir-palavra-passe")({
  head: () => pageHead("Definir palavra-passe", "Definição segura da palavra-passe da tua conta privada."),
  component: SetPassword,
});
function SetPassword() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    async function check() {
      // The auth client exchanges the invitation/recovery hash before getUser resolves.
      const { data } = await supabase.auth.getUser();
      if (active) { setReady(Boolean(data.user)); setChecking(false); }
    }
    void check();
    return () => { active = false; };
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));
    if (password !== String(form.get("confirm"))) { setMessage("As palavras-passe não coincidem."); return; }
    setBusy(true); setMessage("");
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) { setMessage("Não foi possível guardar. Solicita um novo link se este tiver expirado."); return; }
    const { data: admin } = await supabase.rpc("is_active_admin");
    await navigate({ to: admin ? "/admin" : "/area", replace: true });
  }
  return <div className="min-h-screen"><SiteHeader /><main className="page-container"><div className="auth-panel">
    <p className="eyebrow">Acesso seguro</p><h1 className="page-title mt-3">Definir palavra-passe</h1>
    {checking ? <p className="mt-6 text-sm text-muted-foreground">A verificar o teu acesso…</p> : ready ?
      <form onSubmit={submit} className="mt-8 flex flex-col gap-5">
        <label className="field">Nova palavra-passe<input name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /></label>
        <label className="field">Confirmar palavra-passe<input name="confirm" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /></label>
        {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
        <Button size="lg" disabled={busy}>Guardar palavra-passe</Button>
      </form> : <><p role="status" className="mt-6 text-sm text-muted-foreground">O link expirou ou já foi utilizado.</p><Button asChild variant="link" className="mt-4"><Link to="/entrar">Pedir novo link</Link></Button></>}
  </div></main></div>;
}