import { z } from "zod";

import type { Enums, Tables } from "@/integrations/supabase/types";

export type AppRole = Enums<"app_role">;
export type Profile = Tables<"profiles">;

export type Access = {
  profile: Profile | null;
  roles: AppRole[];
};

export type AdminUser = Profile & {
  roles: AppRole[];
};

export type JournalEntry = Tables<"journal_connexions"> & {
  utilisateur: Pick<Profile, "nom" | "prenom" | "email"> | null;
};

export const ROLES = [
  "administrateur",
  "direction",
  "scolarite",
  "enseignant",
  "comptable",
  "etudiant",
] as const satisfies readonly AppRole[];

export const ROLE_LABELS: Record<AppRole, string> = {
  administrateur: "Administrateur",
  direction: "Direction",
  scolarite: "Scolarité",
  enseignant: "Enseignant",
  comptable: "Comptable",
  etudiant: "Étudiant",
};

export const DASHBOARD_LABELS: Record<AppRole, string> = {
  administrateur: "Tableau de bord administrateur",
  direction: "Tableau de bord de la direction",
  scolarite: "Tableau de bord de la scolarité",
  enseignant: "Tableau de bord enseignant",
  comptable: "Tableau de bord comptable",
  etudiant: "Tableau de bord étudiant",
};

export const EVENT_LABELS: Record<string, string> = {
  connexion: "Connexion",
  deconnexion: "Déconnexion",
  echec: "Échec de connexion",
  changement_mot_de_passe: "Changement de mot de passe",
};

export function getPrimaryRole(roles: AppRole[]): AppRole | null {
  return ROLES.find((role) => roles.includes(role)) ?? null;
}

export function hasAdministratorRole(roles: AppRole[]): boolean {
  return roles.includes("administrateur");
}

export function isAppRole(value: string): value is AppRole {
  return ROLES.some((role) => role === value);
}

export function getInitials(prenom: string, nom: string): string {
  return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase() || "GU";
}

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Saisissez une adresse e-mail valide")
  .max(255, "L’adresse e-mail est trop longue");

export const passwordSchema = z
  .string()
  .min(8, "Le mot de passe doit contenir au moins 8 caractères")
  .max(72, "Le mot de passe ne peut pas dépasser 72 caractères")
  .regex(/[A-Z]/, "Le mot de passe doit contenir une majuscule")
  .regex(/[0-9]/, "Le mot de passe doit contenir un chiffre");

const telephoneSchema = z
  .string()
  .trim()
  .max(30, "Le numéro de téléphone est trop long")
  .regex(/^$|^[+0-9 ().-]+$/, "Le numéro de téléphone contient des caractères invalides");

const profileFields = {
  nom: z.string().trim().min(2, "Le nom est requis").max(100, "Le nom est trop long"),
  prenom: z.string().trim().min(2, "Le prénom est requis").max(100, "Le prénom est trop long"),
  telephone: telephoneSchema,
};

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Le mot de passe est requis"),
});

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmation: z.string(),
  })
  .refine((value) => value.password === value.confirmation, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmation"],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Le mot de passe actuel est requis"),
    password: passwordSchema,
    confirmation: z.string(),
  })
  .refine((value) => value.password === value.confirmation, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmation"],
  });

export const updateProfileSchema = z.object(profileFields);

export const createUserSchema = z.object({
  ...profileFields,
  email: emailSchema,
  role: z.enum(ROLES),
  password: passwordSchema,
});

export const updateUserSchema = z.object({
  ...profileFields,
  userId: z.string().uuid("Utilisateur invalide"),
  email: emailSchema,
  actif: z.boolean(),
});

export const updateRolesSchema = z.object({
  userId: z.string().uuid("Utilisateur invalide"),
  roles: z
    .array(z.enum(ROLES))
    .min(1, "Attribuez au moins un rôle")
    .refine((roles) => new Set(roles).size === roles.length, "Les rôles doivent être uniques"),
});

export const journalFiltersSchema = z.object({
  userId: z.union([z.literal(""), z.string().uuid()]),
  dateDebut: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]),
  dateFin: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]),
});
