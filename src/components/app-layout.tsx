import { useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  ScrollText,
  UserRound,
  UsersRound,
} from "lucide-react";

import { BrandMark } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";
import {
  getInitials,
  getPrimaryRole,
  hasAdministratorRole,
  ROLE_LABELS,
  type Access,
} from "@/lib/auth";
import { cn } from "@/lib/utils";
import { canReadAcademic } from "@/lib/academic";
import { AcademicNavigation } from "@/components/academic/academic-navigation";

const baseNavigation = [
  { title: "Tableau de bord", url: "/tableau-de-bord", icon: LayoutDashboard },
  { title: "Mon profil", url: "/profil", icon: UserRound },
] as const;

const adminNavigation = [
  { title: "Utilisateurs", url: "/utilisateurs", icon: UsersRound },
  { title: "Journal des connexions", url: "/journal-connexions", icon: ScrollText },
] as const;

function Navigation({ isAdmin, academic, onNavigate }: { isAdmin: boolean; academic: boolean; onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const items = isAdmin ? [...baseNavigation, ...adminNavigation] : [...baseNavigation];

  return (
    <nav aria-label="Navigation principale" className="space-y-1">
      {items.map((item) => {
        const active = pathname === item.url;
        return (
          <Link
            key={item.url}
            to={item.url}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
            )}
          >
            <item.icon className="size-4" aria-hidden="true" />
            {item.title}
          </Link>
        );
      })}
      {academic && <AcademicNavigation onNavigate={onNavigate} />}
    </nav>
  );
}

export function AppLayout({ access, children }: { access: Access; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const profile = access.profile;
  const primaryRole = getPrimaryRole(access.roles);
  const isAdmin = hasAdministratorRole(access.roles);

  if (!profile) return null;

  async function handleSignOut() {
    setSigningOut(true);
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.rpc("journaliser_evenement", {
      _evenement: "deconnexion",
      _adresse_ip: "",
      _user_agent: navigator.userAgent,
    });
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  const fullName = `${profile.prenom} ${profile.nom}`.trim() || profile.email;
  const initials = getInitials(profile.prenom, profile.nom);

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-72 flex-col overflow-y-auto bg-sidebar p-5 text-sidebar-foreground lg:flex">
        <div className="px-2 py-3">
          <BrandMark />
        </div>
        <div className="my-7 h-px bg-sidebar-border" />
        <p className="mb-3 px-3 text-xs font-semibold tracking-[0.16em] text-sidebar-foreground/45">
          NAVIGATION
        </p>
        <Navigation isAdmin={isAdmin} academic={canReadAcademic(access.roles)} />
        <div className="mt-auto rounded-xl border border-sidebar-border bg-sidebar-accent/45 p-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sidebar-primary text-sm font-bold text-sidebar-primary-foreground">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{fullName}</p>
              <p className="truncate text-xs text-sidebar-foreground/60">
                {primaryRole ? ROLE_LABELS[primaryRole] : "Aucun rôle"}
              </p>
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b bg-card/95 px-5 backdrop-blur sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="lg:hidden" aria-label="Ouvrir le menu">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="bg-sidebar p-5 text-sidebar-foreground">
                <SheetTitle className="mb-8 mt-2 text-left text-sidebar-foreground">
                  <BrandMark compact />
                </SheetTitle>
                <Navigation isAdmin={isAdmin} academic={canReadAcademic(access.roles)} onNavigate={() => setMenuOpen(false)} />
              </SheetContent>
            </Sheet>
            <div>
              <p className="text-xs text-muted-foreground">Connecté en tant que</p>
              <p className="text-sm font-semibold text-foreground sm:text-base">{fullName}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground sm:inline-flex">
              {primaryRole ? ROLE_LABELS[primaryRole] : "Aucun rôle"}
            </span>
            <Button variant="outline" size="sm" onClick={handleSignOut} disabled={signingOut}>
              <LogOut aria-hidden="true" />
              <span className="hidden sm:inline">{signingOut ? "Déconnexion…" : "Se déconnecter"}</span>
              <span className="sr-only sm:hidden">Se déconnecter</span>
            </Button>
          </div>
        </header>
        <main className="p-5 sm:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
