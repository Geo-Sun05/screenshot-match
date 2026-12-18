import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { canReadAcademic, canWriteAcademic } from "@/lib/academic";

export async function assertAcademicAccess(client: SupabaseClient<Database>, userId: string, write = false) {
  const [{ data: profile, error }, { data: roles, error: rolesError }] = await Promise.all([
    client.from("profiles").select("actif").eq("id", userId).single(),
    client.from("user_roles").select("role").eq("user_id", userId),
  ]);
  if (error || rolesError || !profile?.actif) throw new Error("Ce compte est désactivé ou indisponible.");
  const values = (roles ?? []).map((r) => r.role);
  if (!(write ? canWriteAcademic(values) : canReadAcademic(values))) throw new Error("Vous n’avez pas accès à cette opération académique.");
}
