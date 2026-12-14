import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { KeyRound, LoaderCircle } from "lucide-react";

import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { resetPasswordSchema } from "@/lib/auth";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nouveau mot de passe | GESTUNIV" },
      { name: "description", content: "Choisissez un nouveau mot de passe pour votre compte GESTUNIV." },
      { property: "og:title", content: "Nouveau mot de passe | GESTUNIV" },
      { property: "og:description", content: "Choisissez un nouveau mot de passe pour votre compte GESTUNIV." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [checked, setChecked] = useState(false);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const parameters = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    setReady(parameters.get("type") === "recovery");
    setChecked(true);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const parsed = resetPasswordSchema.safeParse({ password, confirmation });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Vérifiez le nouveau mot de passe.");
      return;
    }
    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (updateError) {
      setError("Le mot de passe n’a pas pu être modifié. Le lien a peut-être expiré.");
      setLoading(false);
      return;
    }
    await supabase.rpc("journaliser_evenement", {
      _evenement: "changement_mot_de_passe",
      _adresse_ip: "",
      _user_agent: navigator.userAgent,
    });
    await supabase.auth.signOut();
    await navigate({ to: "/auth", search: { reinitialise: true }, replace: true });
  }

  return (
    <AuthShell
      title="Nouveau mot de passe"
      description="Choisissez un mot de passe de 8 caractères minimum, avec une majuscule et un chiffre."
    >
      {!checked ? (
        <div className="flex justify-center py-8"><LoaderCircle className="animate-spin text-primary" /></div>
      ) : !ready ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-sm leading-6 text-destructive">
          Ce lien de récupération est invalide ou incomplet. Demandez un nouveau lien pour continuer.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="space-y-2">
            <Label htmlFor="new-password">Nouveau mot de passe</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-11"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirmer le mot de passe</Label>
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              className="h-11"
              required
            />
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" size="lg" className="h-11 w-full" disabled={loading}>
            {loading ? <LoaderCircle className="animate-spin" /> : <KeyRound />}
            {loading ? "Enregistrement…" : "Enregistrer le mot de passe"}
          </Button>
        </form>
      )}
      <Button asChild variant="link" className="mt-7 w-full">
        <Link to="/mot-de-passe-oublie">Demander un nouveau lien</Link>
      </Button>
    </AuthShell>
  );
}
