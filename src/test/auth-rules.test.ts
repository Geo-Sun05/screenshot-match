import { describe, expect, it } from "vitest";
import { passwordSchema, resetPasswordSchema, createUserSchema, updateRolesSchema, hasAdministratorRole, getPrimaryRole, ROLES, DASHBOARD_LABELS } from "@/lib/auth";

describe("Règles de sécurité GESTUNIV", () => {
  it("refuse un mot de passe de moins de huit caractères", () => {
    expect(passwordSchema.safeParse("Abcd123").success).toBe(false);
  });
  it("exige une majuscule", () => {
    expect(passwordSchema.safeParse("abcdefgh9").success).toBe(false);
  });
  it("exige un chiffre", () => {
    expect(passwordSchema.safeParse("Abcdefghi").success).toBe(false);
  });
  it("accepte huit caractères comprenant une majuscule et un chiffre", () => {
    expect(passwordSchema.safeParse("Abcdefg9").success).toBe(true);
  });
  it("exige une confirmation identique du nouveau mot de passe", () => {
    expect(resetPasswordSchema.safeParse({password:"Abcdefg9",confirmation:"Abcdefg8"}).success).toBe(false);
  });
  it("refuse une adresse e-mail invalide à la création", () => {
    expect(createUserSchema.safeParse({nom:"Martin",prenom:"Paul",telephone:"",email:"invalide",role:"enseignant",password:"Abcdefg9"}).success).toBe(false);
  });
  it("n’accorde les droits d’administration à aucun autre rôle", () => {
    for (const role of ROLES) expect(hasAdministratorRole([role])).toBe(role === "administrateur");
  });
  it("fournit un tableau de bord distinct aux six rôles", () => {
    expect(new Set(ROLES.map((role) => DASHBOARD_LABELS[role])).size).toBe(6);
    for (const role of ROLES) expect(getPrimaryRole([role])).toBe(role);
  });
  it("refuse les rôles inconnus ou dupliqués", () => {
    const userId="4eeee640-b35b-42f3-9885-d118f94beb24";
    expect(updateRolesSchema.safeParse({userId,roles:["administrateur","administrateur"]}).success).toBe(false);
    expect(updateRolesSchema.safeParse({userId,roles:["superadmin"]}).success).toBe(false);
  });
});
