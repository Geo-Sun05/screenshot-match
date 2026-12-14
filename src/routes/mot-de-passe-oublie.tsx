import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, LoaderCircle, MailCheck, Send } from "lucide-react";

import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { forgotPasswordSchema } from "@/lib/auth";

export const Route = createFileRoute("/mot-de-passe-oublie")({
  head: () => ({
    meta: [
      { title: "Mot de passe oublié | GESTUNIV" },
      { name: "description", content: "Demandez un lien de récupération pour votre compte GESTUNIV." },
      { property: "og:title", content: "Mot de passe oublié | GESTUNIV" },
      { property: "og:description", content: "Demandez un lien de récupération pour votre compte GESTUNIV." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Adresse e-mail invalide.");
      return;
    }
    setLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (resetError) {
      setError("La demande n’a pas pu être envoyée. Réessayez dans quelques instants.");
      return;
    }
    setSent(true);
  }

  return (
    <AuthShell
      title="Récupération"
      description="Nous vous enverrons un lien sécurisé pour choisir un nouveau mot de passe."
    >
      {sent ? (
        <div className="rounded-xl border bg-card p-6 text-center shadow-elegant">
          <MailCheck className="mx-auto mb-4 size-10 text-success" aria-hidden="true" />
          <h3 className="font-semibold">Vérifiez votre messagerie</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Si un compte correspond à {email}, un lien de récupération vient de lui être envoyé.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="space-y-2">
            <Label htmlFor="recovery-email">Adresse e-mail du compte</Label>
            <Input
              id="recovery-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-11"
              required
            />
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" size="lg" className="h-11 w-full" disabled={loading}>
            {loading ? <LoaderCircle className="animate-spin" /> : <Send />}
            {loading ? "Envoi en cours…" : "Envoyer le lien"}
          </Button>
        </form>
      )}
      <Button asChild variant="link" className="mt-7 w-full">
        <Link to="/auth"><ArrowLeft /> Retour à la connexion</Link>
      </Button>
    </AuthShell>
  );
}
