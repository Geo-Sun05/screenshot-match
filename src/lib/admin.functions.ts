import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import {
  createUserSchema,
  journalFiltersSchema,
  updateRolesSchema,
  updateUserSchema,
  type AdminUser,
  type JournalEntry,
} from "@/lib/auth";

async function assertAdministrator(supabase: SupabaseClient<Database>, userId: string) {
  const [{ data: profile, error: profileError }, { data: isAdmin, error: roleError }] =
    await Promise.all([
      supabase.from("profiles").select("actif").eq("id", userId).maybeSingle(),
      supabase.rpc("has_role", { _user_id: userId, _role: "administrateur" }),
    ]);

  if (profileError || roleError) {
    throw new Error("Impossible de vérifier vos autorisations.");
  }
  if (!profile?.actif) {
    throw new Error("Ce compte est désactivé.");
  }
  if (!isAdmin) {
    throw new Error("Vous n’avez pas les droits d’administrateur.");
  }
}

export const listUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AdminUser[]> => {
    await assertAdministrator(context.supabase, context.userId);

    const { data: profiles, error } = await context.supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);

    if (error) {
      throw new Error("La liste des utilisateurs n’a pas pu être chargée.");
    }

    const userIds = profiles.map((profile) => profile.id);
    const { data: roles, error: rolesError } = userIds.length
      ? await context.supabase.from("user_roles").select("user_id, role").in("user_id", userIds)
      : { data: [], error: null };

    if (rolesError) {
      throw new Error("Les rôles des utilisateurs n’ont pas pu être chargés.");
    }

    return profiles.map((profile) => ({
      ...profile,
      roles: roles.filter((item) => item.user_id === profile.id).map((item) => item.role),
    }));
  });

export const createUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => createUserSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdministrator(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: { nom: data.nom, prenom: data.prenom, telephone: data.telephone },
    });

    if (error || !created.user) {
      const message = error?.message.toLowerCase().includes("already")
        ? "Un compte utilise déjà cette adresse e-mail."
        : "Le compte n’a pas pu être créé. Vérifiez les informations saisies.";
      throw new Error(message);
    }

    const userId = created.user.id;
    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .update({
        nom: data.nom,
        prenom: data.prenom,
        email: data.email,
        telephone: data.telephone || null,
        actif: true,
      })
      .eq("id", userId);

    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: userId, role: data.role });

    if (profileError || roleError) {
      await supabaseAdmin.auth.admin.deleteUser(userId);
      throw new Error("La création du compte a été annulée car sa configuration a échoué.");
    }

    return { userId };
  });

export const updateUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => updateUserSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdministrator(context.supabase, context.userId);

    if (data.userId === context.userId && !data.actif) {
      throw new Error("Vous ne pouvez pas désactiver votre propre compte administrateur.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      email: data.email,
      email_confirm: true,
    });

    if (authError) {
      throw new Error("L’adresse e-mail n’a pas pu être mise à jour.");
    }

    const { error } = await supabaseAdmin
      .from("profiles")
      .update({
        nom: data.nom,
        prenom: data.prenom,
        email: data.email,
        telephone: data.telephone || null,
        actif: data.actif,
      })
      .eq("id", data.userId);

    if (error) {
      throw new Error("Les informations du compte n’ont pas pu être enregistrées.");
    }

    return { userId: data.userId };
  });

export const updateUserRoles = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => updateRolesSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdministrator(context.supabase, context.userId);

    if (data.userId === context.userId && !data.roles.includes("administrateur")) {
      throw new Error("Vous ne pouvez pas retirer votre propre rôle administrateur.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: currentRoles, error: readError } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", data.userId);

    if (readError) {
      throw new Error("Les rôles actuels n’ont pas pu être chargés.");
    }

    const current = currentRoles.map((item) => item.role);
    const toAdd = data.roles.filter((role) => !current.includes(role));
    const toRemove = current.filter((role) => !data.roles.includes(role));

    if (toRemove.length) {
      const { error } = await supabaseAdmin
        .from("user_roles")
        .delete()
        .eq("user_id", data.userId)
        .in("role", toRemove);
      if (error) throw new Error("Les anciens rôles n’ont pas pu être retirés.");
    }

    if (toAdd.length) {
      const { error } = await supabaseAdmin
        .from("user_roles")
        .insert(toAdd.map((role) => ({ user_id: data.userId, role })));
      if (error) throw new Error("Les nouveaux rôles n’ont pas pu être attribués.");
    }

    return { userId: data.userId };
  });

export const listConnectionJournal = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => journalFiltersSchema.parse(input))
  .handler(async ({ data, context }): Promise<JournalEntry[]> => {
    await assertAdministrator(context.supabase, context.userId);

    let query = context.supabase
      .from("journal_connexions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(300);

    if (data.userId) query = query.eq("user_id", data.userId);
    if (data.dateDebut) query = query.gte("created_at", `${data.dateDebut}T00:00:00.000Z`);
    if (data.dateFin) {
      const end = new Date(`${data.dateFin}T00:00:00.000Z`);
      end.setUTCDate(end.getUTCDate() + 1);
      query = query.lt("created_at", end.toISOString());
    }

    const [{ data: entries, error }, { data: profiles, error: profilesError }] = await Promise.all([
      query,
      context.supabase.from("profiles").select("id, nom, prenom, email").limit(500),
    ]);

    if (error || profilesError) {
      throw new Error("Le journal des connexions n’a pas pu être chargé.");
    }

    return entries.map((entry) => {
      const profile = profiles.find((item) => item.id === entry.user_id);
      return {
        ...entry,
        utilisateur: profile
          ? { nom: profile.nom, prenom: profile.prenom, email: profile.email }
          : null,
      };
    });
  });
