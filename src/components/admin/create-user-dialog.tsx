import { useState, type FormEvent } from "react";
import { LoaderCircle, UserPlus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createUser } from "@/lib/admin.functions";
import { createUserSchema, isAppRole, ROLE_LABELS, ROLES, type AppRole } from "@/lib/auth";

export function CreateUserDialog({
  open,
  onOpenChange,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => Promise<void>;
}) {
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [role, setRole] = useState<AppRole>("enseignant");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function reset() {
    setNom("");
    setPrenom("");
    setEmail("");
    setTelephone("");
    setRole("enseignant");
    setPassword("");
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const parsed = createUserSchema.safeParse({ nom, prenom, email, telephone, role, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Vérifiez les informations saisies.");
      return;
    }
    setLoading(true);
    try {
      await createUser({ data: parsed.data });
      await onSaved();
      toast.success(`Le compte de ${prenom} ${nom} a été créé.`);
      onOpenChange(false);
      reset();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Le compte n’a pas pu être créé.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Créer un compte utilisateur</DialogTitle>
          <DialogDescription>Le nouvel utilisateur pourra se connecter avec le mot de passe temporaire défini ici.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="create-prenom">Prénom</Label>
              <Input id="create-prenom" value={prenom} onChange={(event) => setPrenom(event.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-nom">Nom</Label>
              <Input id="create-nom" value={nom} onChange={(event) => setNom(event.target.value)} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="create-email">Adresse e-mail</Label>
            <Input id="create-email" type="email" autoComplete="off" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="create-telephone">Téléphone (facultatif)</Label>
            <Input id="create-telephone" type="tel" value={telephone} onChange={(event) => setTelephone(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="create-role">Rôle</Label>
            <Select value={role} onValueChange={(value) => { if (isAppRole(value)) setRole(value); }}>
              <SelectTrigger id="create-role"><SelectValue /></SelectTrigger>
              <SelectContent>
                {ROLES.map((item) => <SelectItem key={item} value={item}>{ROLE_LABELS[item]}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="create-password">Mot de passe temporaire</Label>
            <Input id="create-password" type="text" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            <p className="text-xs text-muted-foreground">8 caractères minimum, avec une majuscule et un chiffre.</p>
          </div>
          {error && <p role="alert" className="rounded-lg bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
            <Button type="submit" disabled={loading}>
              {loading ? <LoaderCircle className="animate-spin" /> : <UserPlus />}
              Créer le compte
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
