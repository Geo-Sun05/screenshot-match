import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Session } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { loginSchema } from "@/lib/auth";

export type LoginResponse =
  | { ok: true; session: Session }
  | { ok: false; message: string };

function createPublicServerClient(url: string, key: string) {
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

async function recordFailure(email: string, ip: string, userAgent: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await supabaseAdmin.rpc("journaliser_echec", {
    _email: email,
    _adresse_ip: ip,
    _user_agent: userAgent,
  });
}

export const signInWithEmail = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => loginSchema.parse(input))
  .handler(async ({ data }): Promise<LoginResponse> => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const request = getRequest();
    const ip = request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
    const userAgent = request?.headers.get("user-agent") ?? "";
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];

    if (!url || !key) {
      throw new Error("Le service de connexion est momentanément indisponible.");
    }

    const supabasePublic = createPublicServerClient(url, key);
    const { data: authData, error } = await supabasePublic.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error || !authData.session || !authData.user) {
      await recordFailure(data.email, ip, userAgent);
      return { ok: false, message: error?.code === "user_banned" ? "Ce compte est désactivé. Contactez l’administrateur." : "E-mail ou mot de passe incorrect." };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("actif")
      .eq("id", authData.user.id)
      .maybeSingle();

    if (profileError || !profile) {
      return {
        ok: false,
        message: "Votre profil utilisateur est indisponible. Contactez l’administrateur.",
      };
    }

    if (!profile.actif) {
      await recordFailure(data.email, ip, userAgent);
      return {
        ok: false,
        message: "Ce compte est désactivé. Contactez l’administrateur.",
      };
    }

    const { error: journalError } = await supabasePublic.rpc("journaliser_evenement", {
      _evenement: "connexion",
      _adresse_ip: ip,
      _user_agent: userAgent,
    });
    if (journalError) throw new Error("La connexion n’a pas pu être journalisée.");
    return { ok: true, session: authData.session };
  });
