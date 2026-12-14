import { createFileRoute } from "@tanstack/react-router";
import { LayoutDashboard } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { DASHBOARD_LABELS, getPrimaryRole, ROLE_LABELS } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/tableau-de-bord")({
  head: () => ({
    meta: [
      { title: "Tableau de bord | GESTUNIV" },
      { name: "description", content: "Votre tableau de bord personnel dans le portail GESTUNIV." },
      { property: "og:title", content: "Tableau de bord | GESTUNIV" },
      { property: "og:description", content: "Votre tableau de bord personnel dans le portail GESTUNIV." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { access } = Route.useRouteContext();
  const role = getPrimaryRole(access.roles);

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        eyebrow={role ? `ESPACE ${ROLE_LABELS[role].toUpperCase()}` : "VOTRE ESPACE"}
        title={role ? DASHBOARD_LABELS[role] : "Tableau de bord"}
        description="Bienvenue dans votre espace de travail GESTUNIV, adapté à vos autorisations."
      />
      <Card className="border-dashed shadow-elegant">
        <CardContent className="flex min-h-72 flex-col items-center justify-center p-8 text-center">
          <span className="mb-5 grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
            <LayoutDashboard className="size-7" aria-hidden="true" />
          </span>
          <h2 className="font-display text-2xl font-semibold">Votre espace est prêt</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Le socle d’authentification et de gestion des rôles est actif. Aucun module métier n’est encore activé.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
