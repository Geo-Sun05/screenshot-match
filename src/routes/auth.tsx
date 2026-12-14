import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, LoaderCircle, LogIn } from "lucide-react";
import { z } from "zod";

import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { loginSchema } from "@/lib/auth";
import { signInWithEmail } from "@/lib/session.functions";

export const Route = createFileRoute("/auth")({
  validateSearch: z.object({
    desactive: z.boolean().optional(),
    reinitialise: z.boolean().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Connexion | GESTUNIV" },
      {
        name: "description",
        content: "Connectez-vous à votre espace universitaire sécurisé GESTUNIV.",
      },
      { property: "og:title", content: "Connexion | GESTUNIV" },
      {
        property: "og:description",
        content: "Connectez-vous à votre espace universitaire sécurisé GESTUNIV.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function redirectConnectedUser() {
      const { data } = await supabase.auth.getSession();
      if (data.session) await navigate({ to: "/tableau-de-bord", replace: true });
    }
    void redirectConnectedUser();
  }, [navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Vérifiez les informations saisies.");
      return;
    }

    setLoading(true);
    try {
      const result = await signInWithEmail({ data: parsed.data });
      if (!result.ok) {
        setError(result.message);
        return;
      }

      const { error: sessionError } = await supabase.auth.setSession({
        access_token: result.session.access_token,
        refresh_token: result.session.refresh_token,
      });
      if (sessionError) {
        setError("La session n’a pas pu être ouverte. Réessayez.");
        return;
      }

      await supabase.rpc("journaliser_evenement", {
        _evenement: "connexion",
        _adresse_ip: "",
        _user_agent: navigator.userAgent,
      });
      await navigate({ to: "/tableau-de-bord", replace: true });
    } catch {
      setError("La connexion est momentanément indisponible. Réessayez dans quelques instants.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Bienvenue"
      description="Saisissez vos identifiants pour accéder à votre espace GESTUNIV."
    >
      {search.desactive && (
        <div role="alert" className="mb-5 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          Ce compte est désactivé. Contactez l’administrateur.
        </div>
      )}
      {search.reinitialise && (
        <div role="status" className="mb-5 rounded-lg border border-success/30 bg-success/5 p-3 text-sm text-success">
          Votre mot de passe a été modifié. Vous pouvez maintenant vous connecter.
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="space-y-2">
          <Label htmlFor="email">Adresse e-mail</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="nom@universite.mg"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-11"
            required
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Mot de passe</Label>
            <Link to="/mot-de-passe-oublie" className="text-xs font-semibold text-primary hover:underline">
              Mot de passe oublié ?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-11 pr-11"
              required
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-1 right-1"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </Button>
          </div>
        </div>
        {error && (
          <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="h-11 w-full" disabled={loading}>
          {loading ? <LoaderCircle className="animate-spin" /> : <LogIn />}
          {loading ? "Connexion en cours…" : "Se connecter"}
        </Button>
      </form>
      <p className="mt-8 text-center text-xs leading-5 text-muted-foreground">
        La création de compte est réservée à l’administrateur de l’université.
      </p>
    </AuthShell>
  );
}
