import { GraduationCap, LockKeyhole, ShieldCheck, ScrollText } from "lucide-react";
import type { ReactNode } from "react";

const guarantees = [
  { icon: LockKeyhole, label: "Accès réservé aux comptes autorisés" },
  { icon: ShieldCheck, label: "Droits adaptés à chaque fonction" },
  { icon: ScrollText, label: "Activité de connexion journalisée" },
];

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
        <GraduationCap className="size-6" aria-hidden="true" />
      </span>
      <div>
        <p className="font-display text-2xl font-semibold tracking-tight">GESTUNIV</p>
        {!compact && <p className="text-xs tracking-[0.18em] opacity-70">PORTAIL UNIVERSITAIRE</p>}
      </div>
    </div>
  );
}

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <section className="hidden flex-col justify-between bg-sidebar p-12 text-sidebar-foreground lg:flex xl:p-16">
        <BrandMark />
        <div className="max-w-xl">
          <p className="mb-5 text-sm font-semibold tracking-[0.18em] text-sidebar-primary">
            VOTRE ESPACE DE TRAVAIL
          </p>
          <h1 className="font-display text-5xl leading-tight font-medium xl:text-6xl">
            Une gestion universitaire claire et sécurisée.
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 opacity-75">
            Retrouvez votre espace personnel selon votre fonction au sein de l’université.
          </p>
          <ul className="mt-10 space-y-4">
            {guarantees.map((item) => (
              <li key={item.label} className="flex items-center gap-3 text-sm">
                <span className="grid size-9 place-items-center rounded-lg bg-sidebar-accent text-sidebar-primary">
                  <item.icon className="size-4" aria-hidden="true" />
                </span>
                {item.label}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs opacity-55">GESTUNIV · Administration universitaire</p>
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-10 text-primary lg:hidden">
            <BrandMark compact />
          </div>
          <div className="mb-8">
            <h2 className="font-display text-4xl font-semibold tracking-tight text-foreground">
              {title}
            </h2>
            <p className="mt-3 leading-6 text-muted-foreground">{description}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
