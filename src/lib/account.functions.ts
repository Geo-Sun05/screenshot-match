import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { updateProfileSchema, type Access } from "@/lib/auth";

export const getMyAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Access> => {
    const [{ data: profile, error: profileError }, { data: roles, error: rolesError }] =
      await Promise.all([
        context.supabase.from("profiles").select("*").eq("id", context.userId).maybeSingle(),
        context.supabase.from("user_roles").select("role").eq("user_id", context.userId),
      ]);

    if (profileError || rolesError) {
      throw new Error("Impossible de charger vos informations de connexion.");
    }

    return { profile, roles: (roles ?? []).map((item) => item.role) };
  });

export const updateMyProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => updateProfileSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: currentProfile, error: currentError } = await context.supabase
      .from("profiles")
      .select("actif")
      .eq("id", context.userId)
      .single();

    if (currentError || !currentProfile?.actif) {
      throw new Error("Ce compte est désactivé ou indisponible.");
    }

    const { data: profile, error } = await context.supabase
      .from("profiles")
      .update({
        nom: data.nom,
        prenom: data.prenom,
        telephone: data.telephone || null,
      })
      .eq("id", context.userId)
      .select()
      .single();

    if (error) {
      throw new Error("Les informations du profil n’ont pas pu être enregistrées.");
    }

    return profile;
  });
