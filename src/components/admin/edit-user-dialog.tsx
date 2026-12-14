import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, Save } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { updateUser, updateUserRoles } from "@/lib/admin.functions";
import {
  ROLE_LABELS,
  ROLES,
  updateUserSchema,
  updateRolesSchema,
  type AdminUser,
  type AppRole,
} from "@/lib/auth";

export function EditUserDialog({
  user,
  currentUserId,
  onOpenChange,
  onSaved,
}: {
  user: AdminUser | null;
  currentUserId: string;
  onOpenChange: (open: boolean) => void;
  onSaved: () => Promise<void>;
}) {
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [actif, setActif] = useState(true);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    setNom(user.nom);
    setPrenom(user.prenom);
    setEmail(user.email);
    setTelephone(user.telephone ?? "");
    setActif(user.actif);
    setRoles(user.roles);
    setError("");
  }, [user]);

  function toggleRole(role: AppRole, checked: boolean) {
    setRoles((current) => checked ? [...current, role] : current.filter((item) => item !== role));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setError("");
    const parsed = updateUserSchema.safeParse({ userId: user.id, nom, prenom, email, telephone, actif });
    const parsedRoles = updateRolesSchema.safeParse({ userId: user.id, roles });
    if (!parsed.success || !parsedRoles.success) {
      setError(parsed.error?.issues[0]?.message ?? parsedRoles.error?.issues[0]?.message ?? "Vérifiez les informations saisies.");
      return;
    }
    setLoading(true);
    try {
      await updateUser({ data: parsed.data });
      await updateUserRoles({ data: parsedRoles.data });
      await onSaved();
      toast.success("Le compte utilisateur a été mis à jour.");
      onOpenChange(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Le compte n’a pas pu être modifié.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={Boolean(user)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Modifier le compte</DialogTitle>
          <DialogDescription>Mettez à jour les coordonnées, les rôles et l’accès de cet utilisateur.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="edit-prenom">Prénom</Label>
              <Input id="edit-prenom" value={prenom} onChange={(event) => setPrenom(event.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-nom">Nom</Label>
              <Input id="edit-nom" value={nom} onChange={(event) => setNom(event.target.value)} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-email">Adresse e-mail</Label>
            <Input id="edit-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-telephone">Téléphone</Label>
            <Input id="edit-telephone" type="tel" value={telephone} onChange={(event) => setTelephone(event.target.value)} />
          </div>
          <fieldset className="rounded-lg border p-4">
            <legend className="px-1 text-sm font-medium">Rôles attribués</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {ROLES.map((role) => (
                <Label key={role} className="flex cursor-pointer items-center gap-2 font-normal">
                  <Checkbox
                    checked={roles.includes(role)}
                    onCheckedChange={(checked) => toggleRole(role, checked === true)}
                    disabled={user?.id === currentUserId && role === "administrateur"}
                  />
                  {ROLE_LABELS[role]}
                </Label>
              ))}
            </div>
          </fieldset>
          <div className="flex items-center justify-between rounded-lg bg-muted p-4">
            <div>
              <Label htmlFor="edit-actif">Compte actif</Label>
              <p className="text-xs text-muted-foreground">Un compte désactivé ne peut pas se connecter.</p>
            </div>
            <Switch id="edit-actif" checked={actif} onCheckedChange={setActif} disabled={user?.id === currentUserId} />
          </div>
          {error && <p role="alert" className="rounded-lg bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
            <Button type="submit" disabled={loading}>
              {loading ? <LoaderCircle className="animate-spin" /> : <Save />}
              Enregistrer les modifications
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
