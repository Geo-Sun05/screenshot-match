import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { FilterX, LoaderCircle, ScrollText } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listConnectionJournal, listUsers } from "@/lib/admin.functions";
import { EVENT_LABELS } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/_admin/journal-connexions")({
  head: () => ({
    meta: [
      { title: "Journal des connexions | GESTUNIV" },
      { name: "description", content: "Consultez et filtrez l’activité de connexion des utilisateurs GESTUNIV." },
      { property: "og:title", content: "Journal des connexions | GESTUNIV" },
      { property: "og:description", content: "Consultez et filtrez l’activité de connexion des utilisateurs GESTUNIV." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: JournalPage,
});

const dateTimeFormatter = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" });

function JournalPage() {
  const [userId, setUserId] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const { data: users } = useQuery({ queryKey: ["admin-users"], queryFn: () => listUsers() });
  const { data: entries, isLoading, error } = useQuery({
    queryKey: ["connection-journal", userId, dateDebut, dateFin],
    queryFn: () => listConnectionJournal({ data: { userId, dateDebut, dateFin } }),
  });

  function resetFilters() {
    setUserId("");
    setDateDebut("");
    setDateFin("");
  }

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        eyebrow="SÉCURITÉ"
        title="Journal des connexions"
        description="Consultez les connexions, déconnexions, échecs et changements de mot de passe."
      />

      <Card className="mb-5 shadow-elegant">
        <CardContent className="grid gap-4 p-4 md:grid-cols-[1.5fr_1fr_1fr_auto] md:items-end">
          <div className="space-y-2">
            <Label htmlFor="journal-user">Utilisateur</Label>
            <Select value={userId || "tous"} onValueChange={(value) => setUserId(value === "tous" ? "" : value)}>
              <SelectTrigger id="journal-user"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="tous">Tous les utilisateurs</SelectItem>
                {(users ?? []).map((user) => <SelectItem key={user.id} value={user.id}>{user.prenom} {user.nom}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="journal-start">Du</Label>
            <Input id="journal-start" type="date" value={dateDebut} onChange={(event) => setDateDebut(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="journal-end">Au</Label>
            <Input id="journal-end" type="date" value={dateFin} onChange={(event) => setDateFin(event.target.value)} />
          </div>
          <Button type="button" variant="outline" onClick={resetFilters}><FilterX /> Réinitialiser</Button>
        </CardContent>
      </Card>

      <Card className="overflow-hidden shadow-elegant">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex min-h-64 items-center justify-center gap-2 text-muted-foreground"><LoaderCircle className="animate-spin" /> Chargement du journal…</div>
          ) : error ? (
            <p role="alert" className="p-8 text-center text-sm text-destructive">Le journal des connexions n’a pas pu être chargé.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Date et heure</TableHead>
                  <TableHead>Utilisateur</TableHead>
                  <TableHead>Événement</TableHead>
                  <TableHead>Adresse IP</TableHead>
                  <TableHead className="pr-5">Navigateur</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(entries ?? []).map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="whitespace-nowrap py-4 pl-5 text-muted-foreground">{dateTimeFormatter.format(new Date(entry.created_at))}</TableCell>
                    <TableCell>
                      <p className="font-medium">{entry.utilisateur ? `${entry.utilisateur.prenom} ${entry.utilisateur.nom}` : "Utilisateur supprimé"}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{entry.utilisateur?.email ?? "—"}</p>
                    </TableCell>
                    <TableCell><Badge variant={entry.evenement === "echec" ? "destructive" : "secondary"}>{EVENT_LABELS[entry.evenement] ?? entry.evenement}</Badge></TableCell>
                    <TableCell className="text-muted-foreground">{entry.adresse_ip || "Non disponible"}</TableCell>
                    <TableCell className="max-w-56 truncate pr-5 text-xs text-muted-foreground" title={entry.user_agent ?? undefined}>{entry.user_agent || "Non disponible"}</TableCell>
                  </TableRow>
                ))}
                {!entries?.length && (
                  <TableRow><TableCell colSpan={5} className="py-14 text-center text-muted-foreground"><ScrollText className="mx-auto mb-3 size-7" />Aucun événement ne correspond à ces filtres.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
