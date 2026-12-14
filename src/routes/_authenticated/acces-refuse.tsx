import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/_authenticated/acces-refuse")({
  head: () => ({
    meta: [
      { title: "Accès refusé | GESTUNIV" },
      { name: "description", content: "Cette page n’est pas accessible avec vos autorisations GESTUNIV." },
      { property: "og:title", content: "Accès refusé | GESTUNIV" },
      { property: "og:description", content: "Cette page n’est pas accessible avec vos autorisations GESTUNIV." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AccessDeniedPage,
});

function AccessDeniedPage() {
  return (
    <div className="grid min-h-[70vh] place-items-center">
      <Card className="w-full max-w-lg shadow-elegant">
        <CardContent className="p-8 text-center sm:p-10">
          <span className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive">
            <ShieldX className="size-7" aria-hidden="true" />
          </span>
          <h1 className="font-display text-3xl font-semibold">Accès refusé</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Votre rôle ne vous permet pas d’ouvrir cette page. Contactez un administrateur si vous pensez qu’il s’agit d’une erreur.
          </p>
          <Button asChild className="mt-7">
            <Link to="/tableau-de-bord">Retour au tableau de bord</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
