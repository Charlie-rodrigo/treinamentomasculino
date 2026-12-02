import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

export type Profile = { id: string; name: string; email: string; whatsapp: string; status: string };

type AuthState = { user: User | null; profile: Profile | null; isAdmin: boolean; loading: boolean };
const AuthContext = createContext<AuthState>({ user: null, profile: null, isAdmin: false, loading: true });

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    let generation = 0;
    const load = async (u: User | null) => {
      const current = ++generation;
      if (!alive) return;
      setUser(u);
      if (!u) { setProfile(null); setIsAdmin(false); setLoading(false); return; }
      const [{ data: p }, { data: r }] = await Promise.all([
        supabase.from("profiles").select("id,name,email,whatsapp,status").eq("id", u.id).maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", u.id),
      ]);
      if (!alive || generation !== current) return;
      setProfile(p); setIsAdmin((r ?? []).some((x) => x.role === "admin")); setLoading(false);
    };
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (!["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED", "PASSWORD_RECOVERY"].includes(event)) return;
      setTimeout(async () => {
        if (!alive) return;
        if (event === "SIGNED_OUT") { await queryClient.cancelQueries(); queryClient.clear(); }
        await load(s?.user ?? null);
        await router.invalidate();
        if (event !== "SIGNED_OUT") await queryClient.invalidateQueries();
      }, 0);
    });
    supabase.auth.getUser().then(({ data }) => load(data.user));
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, [queryClient, router]);
  return <AuthContext.Provider value={{ user, profile, isAdmin: isAdmin && profile?.status === "active", loading }}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
