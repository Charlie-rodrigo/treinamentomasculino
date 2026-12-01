export async function assertActiveAdmin(supabase: any) {
  const { data, error } = await supabase.rpc("is_active_admin");
  if (error || data !== true) throw new Error("Acesso reservado ao administrador.");
}
