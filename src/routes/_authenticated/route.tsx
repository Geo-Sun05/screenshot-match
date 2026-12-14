import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AppLayout } from "@/components/app-layout";
import { supabase } from "@/integrations/supabase/client";
import { getMyAccess } from "@/lib/account.functions";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      throw redirect({ to: "/auth" });
    }

    const access = await getMyAccess();
    if (!access.profile || !access.profile.actif) {
      await supabase.auth.signOut();
      throw redirect({ to: "/auth", search: { desactive: true } });
    }

    return { access };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { access } = Route.useRouteContext();
  return (
    <AppLayout access={access}>
      <Outlet />
    </AppLayout>
  );
}
