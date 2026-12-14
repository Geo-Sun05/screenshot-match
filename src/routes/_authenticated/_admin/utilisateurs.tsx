import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, Pencil, Search, UserPlus, UsersRound } from "lucide-react";

import { CreateUserDialog } from "@/components/admin/create-user-dialog";
import { EditUserDialog } from "@/components/admin/edit-user-dialog";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listUsers } from "@/lib/admin.functions";
import { isAppRole, ROLE_LABELS, ROLES, type AdminUser } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/_admin/utilisateurs")({
  head: () => ({
    meta: [
      { title: "Utilisateurs | GESTUNIV" },
      { name: "description", content: "Administrez les comptes, les rôles et les accès au portail GESTUNIV." },
      { property: "og:title", content: "Utilisateurs | GESTUNIV" },
      { property: "og:description", content: "Administrez les comptes, les rôles et les accès au portail GESTUNIV." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UsersPage,
});

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });

function UsersPage() {
  const queryClient = useQueryClient();
  const { access } = Route.useRouteContext();
  const { data: users, isLoading, error } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => listUsers(),
  });
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("tous");
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (users ?? []).filter((user) => {
      const matchesSearch = !term || `${user.prenom} ${user.nom} ${user.email}`.toLowerCase().includes(term);
      const matchesRole = roleFilter === "tous" || user.roles.some((role) => role === roleFilter);
      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  async function refreshUsers() {
    await queryClient.invalidateQueries({ queryKey: ["admin-users"] });
  }

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        eyebrow="ADMINISTRATION"
        title="Utilisateurs"
        description="Créez les comptes, attribuez les rôles et contrôlez les accès au portail."
        action={<Button onClick={() => setCreateOpen(true)}><UserPlus /> Nouvel utilisateur</Button>}
      />

      <Card className="mb-5 shadow-elegant">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input aria-label="Rechercher un utilisateur" placeholder="Rechercher par nom ou e-mail…" value={search} onChange={(event) => setSearch(event.target.value)} className="pl-9" />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="sm:w-56" aria-label="Filtrer par rôle"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="tous">Tous les rôles</SelectItem>
              {ROLES.map((role) => <SelectItem key={role} value={role}>{ROLE_LABELS[role]}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden shadow-elegant">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex min-h-64 items-center justify-center gap-2 text-muted-foreground"><LoaderCircle className="animate-spin" /> Chargement des utilisateurs…</div>
          ) : error ? (
            <p role="alert" className="p-8 text-center text-sm text-destructive">La liste des utilisateurs n’a pas pu être chargée.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Utilisateur</TableHead>
                  <TableHead>Rôles</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Créé le</TableHead>
                  <TableHead className="pr-5 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="py-4 pl-5">
                      <p className="font-semibold">{user.prenom} {user.nom}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{user.email}</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex max-w-64 flex-wrap gap-1">
                        {user.roles.length ? user.roles.map((role) => <Badge key={role} variant="secondary">{ROLE_LABELS[role]}</Badge>) : <span className="text-xs text-muted-foreground">Aucun rôle</span>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.actif ? "secondary" : "destructive"} className={user.actif ? "bg-success/10 text-success" : undefined}>
                        {user.actif ? "Actif" : "Désactivé"}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">{dateFormatter.format(new Date(user.created_at))}</TableCell>
                    <TableCell className="pr-5 text-right">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedUser(user)}><Pencil /> Modifier</Button>
                    </TableCell>
                  </TableRow>
                ))}
                {!filteredUsers.length && (
                  <TableRow><TableCell colSpan={5} className="py-14 text-center text-muted-foreground"><UsersRound className="mx-auto mb-3 size-7" />Aucun utilisateur ne correspond à ces critères.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CreateUserDialog open={createOpen} onOpenChange={setCreateOpen} onSaved={refreshUsers} />
      <EditUserDialog user={selectedUser} currentUserId={access.profile?.id ?? ""} onOpenChange={(open) => { if (!open) setSelectedUser(null); }} onSaved={refreshUsers} />
    </div>
  );
}
