import { useState, type FormEvent } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { KeyRound, LoaderCircle, Save, UserRound } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { updateMyProfile } from "@/lib/account.functions";
import { changePasswordSchema, getPrimaryRole, ROLE_LABELS, updateProfileSchema } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/profil")({
  head: () => ({
    meta: [
      { title: "Mon profil | GESTUNIV" },
      { name: "description", content: "Gérez vos informations personnelles et votre mot de passe GESTUNIV." },
      { property: "og:title", content: "Mon profil | GESTUNIV" },
      { property: "og:description", content: "Gérez vos informations personnelles et votre mot de passe GESTUNIV." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { access } = Route.useRouteContext();
  const router = useRouter();
  const profile = access.profile;
  const [nom, setNom] = useState(profile?.nom ?? "");
  const [prenom, setPrenom] = useState(profile?.prenom ?? "");
  const [telephone, setTelephone] = useState(profile?.telephone ?? "");
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const role = getPrimaryRole(access.roles);

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileError("");
    const parsed = updateProfileSchema.safeParse({ nom, prenom, telephone });
    if (!parsed.success) {
      setProfileError(parsed.error.issues[0]?.message ?? "Vérifiez les informations saisies.");
      return;
    }
    setProfileLoading(true);
    try {
      await updateMyProfile({ data: parsed.data });
      await router.invalidate();
      toast.success("Votre profil a été mis à jour.");
    } catch {
      setProfileError("Les informations n’ont pas pu être enregistrées.");
    } finally {
      setProfileLoading(false);
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError("");
    const parsed = changePasswordSchema.safeParse({ currentPassword, password, confirmation });
    if (!parsed.success) {
      setPasswordError(parsed.error.issues[0]?.message ?? "Vérifiez les mots de passe saisis.");
      return;
    }
    setPasswordLoading(true);
    const { error } = await supabase.auth.updateUser({
      password: parsed.data.password,
      current_password: parsed.data.currentPassword,
    });
    if (error) {
      setPasswordError(
        error.message.toLowerCase().includes("current password")
          ? "Le mot de passe actuel est incorrect."
          : "Le mot de passe n’a pas pu être modifié.",
      );
      setPasswordLoading(false);
      return;
    }
    await supabase.rpc("journaliser_evenement", {
      _evenement: "changement_mot_de_passe",
      _adresse_ip: "",
      _user_agent: navigator.userAgent,
    });
    setCurrentPassword("");
    setPassword("");
    setConfirmation("");
    setPasswordLoading(false);
    toast.success("Votre mot de passe a été modifié.");
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="COMPTE PERSONNEL"
        title="Mon profil"
        description="Mettez à jour vos coordonnées et renforcez la sécurité de votre compte."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><UserRound className="size-5 text-primary" /> Informations personnelles</CardTitle>
            <CardDescription>
              {role ? `Votre fonction principale : ${ROLE_LABELS[role]}.` : "Aucun rôle attribué."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleProfileSubmit} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="profile-prenom">Prénom</Label>
                  <Input id="profile-prenom" value={prenom} onChange={(event) => setPrenom(event.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profile-nom">Nom</Label>
                  <Input id="profile-nom" value={nom} onChange={(event) => setNom(event.target.value)} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-email">Adresse e-mail</Label>
                <Input id="profile-email" type="email" value={profile?.email ?? ""} disabled />
                <p className="text-xs text-muted-foreground">L’adresse e-mail est gérée par l’administrateur.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-telephone">Téléphone</Label>
                <Input id="profile-telephone" type="tel" autoComplete="tel" value={telephone} onChange={(event) => setTelephone(event.target.value)} />
              </div>
              {profileError && <p role="alert" className="text-sm text-destructive">{profileError}</p>}
              <Button type="submit" disabled={profileLoading}>
                {profileLoading ? <LoaderCircle className="animate-spin" /> : <Save />}
                Enregistrer les informations
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><KeyRound className="size-5 text-primary" /> Mot de passe</CardTitle>
            <CardDescription>8 caractères minimum, avec une majuscule et un chiffre.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-4" noValidate>
              <div className="space-y-2">
                <Label htmlFor="current-password">Mot de passe actuel</Label>
                <Input id="current-password" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-new-password">Nouveau mot de passe</Label>
                <Input id="profile-new-password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-confirm-password">Confirmer le nouveau mot de passe</Label>
                <Input id="profile-confirm-password" type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required />
              </div>
              {passwordError && <p role="alert" className="text-sm text-destructive">{passwordError}</p>}
              <Button type="submit" disabled={passwordLoading}>
                {passwordLoading ? <LoaderCircle className="animate-spin" /> : <KeyRound />}
                Modifier le mot de passe
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
