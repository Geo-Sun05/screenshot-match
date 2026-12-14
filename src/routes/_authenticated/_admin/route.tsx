import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { hasAdministratorRole } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/_admin")({
  beforeLoad: ({ context }) => {
    if (!hasAdministratorRole(context.access.roles)) {
      throw redirect({ to: "/acces-refuse" });
    }
  },
  component: () => <Outlet />,
});
