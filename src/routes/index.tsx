import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LoaderCircle } from "lucide-react";

import { BrandMark } from "@/components/auth-shell";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GESTUNIV | Portail universitaire" },
      {
        name: "description",
        content: "Accédez à votre espace universitaire sécurisé GESTUNIV.",
      },
      { property: "og:title", content: "GESTUNIV | Portail universitaire" },
      {
        property: "og:description",
        content: "Accédez à votre espace universitaire sécurisé GESTUNIV.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();

  useEffect(() => {
    async function resolveSession() {
      const { data } = await supabase.auth.getSession();
      await navigate({ to: data.session ? "/tableau-de-bord" : "/auth", replace: true });
    }
    void resolveSession();
  }, [navigate]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-sidebar text-sidebar-foreground">
      <BrandMark />
      <div className="flex items-center gap-2 text-sm text-sidebar-foreground/70">
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        Ouverture du portail…
      </div>
    </main>
  );
}
