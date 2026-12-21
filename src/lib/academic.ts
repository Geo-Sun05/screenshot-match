import { z } from "zod";
import type { AppRole } from "@/lib/auth";

export const ENTITIES = ["annees_academiques", "facultes", "departements", "formations", "niveaux", "classes", "matieres"] as const;
export type AcademicEntity = typeof ENTITIES[number];
export function canReadAcademic(roles: readonly AppRole[]) { return roles.some((role) => role === "administrateur" || role === "scolarite" || role === "direction"); }
export function canWriteAcademic(roles: readonly AppRole[]) { return roles.some((role) => role === "administrateur" || role === "scolarite"); }
const requiredText = z.string().trim().min(1, "Ce champ est obligatoire.").max(200, "200 caractères maximum.");
const description = z.string().trim().max(3000, "3 000 caractères maximum.").nullable();
const uuid = z.string().uuid("Choisissez un élément dans la liste.");
const positiveInt = z.number().int("Saisissez un nombre entier.").positive("La valeur doit être positive.").max(2147483647);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Saisissez une date valide.").refine((value) => { const parsed = new Date(`${value}T00:00:00Z`); return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value; }, "Saisissez une date valide.");
export const academicValues = {
  annees_academiques: z.object({ libelle: requiredText, date_debut: date, date_fin: date }).refine((v) => v.date_fin > v.date_debut, {message: "La date de fin doit être après la date de début.", path: ["date_fin"]}),
  facultes: z.object({ code: requiredText, nom: requiredText, description }),
  departements: z.object({ code: requiredText, nom: requiredText, faculte_id: uuid }),
  formations: z.object({ code: requiredText, intitule: requiredText, diplome: z.enum(["licence", "master", "doctorat", "autre"]), departement_id: uuid, duree_annees: positiveInt, description, responsable_id: uuid.nullable() }),
  niveaux: z.object({ code: requiredText, libelle: requiredText, formation_id: uuid, ordre: positiveInt }),
  classes: z.object({ nom: requiredText, niveau_id: uuid, annee_academique_id: uuid, capacite: positiveInt.nullable() }),
  matieres: z.object({ code_ue: requiredText, intitule: requiredText, credits: positiveInt, coefficient: z.number().positive("Le coefficient doit être positif.").max(1000000), semestre: z.number().int().min(1).max(2), volume_horaire: z.number().int().min(0, "Le volume horaire ne peut pas être négatif.").max(2147483647), niveau_id: uuid }),
};
const identity = { id: uuid.nullable() };
export const saveAcademicSchema = z.discriminatedUnion("entity", [
  z.object({ entity: z.literal("annees_academiques"), ...identity, values: academicValues.annees_academiques }),
  z.object({ entity: z.literal("facultes"), ...identity, values: academicValues.facultes }),
  z.object({ entity: z.literal("departements"), ...identity, values: academicValues.departements }),
  z.object({ entity: z.literal("formations"), ...identity, values: academicValues.formations }),
  z.object({ entity: z.literal("niveaux"), ...identity, values: academicValues.niveaux }),
  z.object({ entity: z.literal("classes"), ...identity, values: academicValues.classes }),
  z.object({ entity: z.literal("matieres"), ...identity, values: academicValues.matieres }),
]);
export const academicActionSchema = z.object({ entity: z.enum(ENTITIES), id: uuid });
export const academicSearchSchema = z.object({ q: z.string().default("").catch(""), page: z.number().int().default(1).catch(1), sort: z.string().default("").catch(""), desc: z.boolean().default(false).catch(false), faculte: z.string().default("").catch(""), departement: z.string().default("").catch(""), formation: z.string().default("").catch(""), niveau: z.string().default("").catch("") });
export type AcademicSearch = z.infer<typeof academicSearchSchema>;
const filterId = z.union([z.literal(""), uuid]).default("");
export const listAcademicSchema = z.object({ entity: z.enum(ENTITIES), q: z.string().trim().max(200).default(""), page: z.number().int().min(1).max(1000000).default(1), sort: z.string().max(80).default(""), desc: z.boolean().default(false), faculte: filterId, departement: filterId, formation: filterId, niveau: filterId, id: filterId });
const scalarSchema = z.union([z.string(), z.number(), z.boolean(), z.null()]);
const nested1 = z.record(z.string(), scalarSchema);
const nested2 = z.record(z.string(), z.union([scalarSchema, nested1]));
const nested3 = z.record(z.string(), z.union([scalarSchema, nested2]));
export const academicRowSchema = z.object({ id: uuid }).catchall(z.union([scalarSchema, nested3]));
export type AcademicRow = z.infer<typeof academicRowSchema>;
export type AcademicField = { key: string; label: string; kind?: "text" | "textarea" | "number" | "date" | "relation" | "enum"; relation?: AcademicEntity | "profiles"; optional?: boolean; min?: number; decimal?: boolean };
type AcademicConfig = { title: string; singular: string; url: string; label: string; select: string; search: string[]; fields: AcademicField[] };
export const ACADEMIC_CONFIG: Record<AcademicEntity, AcademicConfig> = {
  annees_academiques: {title:"Années académiques",singular:"une année académique",url:"/annees-academiques",label:"libelle",select:"*",search:["libelle"],fields:[{key:"libelle",label:"Libellé"},{key:"date_debut",label:"Date de début",kind:"date"},{key:"date_fin",label:"Date de fin",kind:"date"}]},
  facultes: {title:"Facultés",singular:"une faculté",url:"/facultes",label:"nom",select:"*",search:["code","nom"],fields:[{key:"code",label:"Code"},{key:"nom",label:"Nom"},{key:"description",label:"Description",kind:"textarea",optional:true}]},
  departements: {title:"Départements",singular:"un département",url:"/departements",label:"nom",select:"*, facultes(nom)",search:["code","nom"],fields:[{key:"code",label:"Code"},{key:"nom",label:"Nom"},{key:"faculte_id",label:"Faculté",kind:"relation",relation:"facultes"}]},
  formations: {title:"Formations",singular:"une formation",url:"/formations",label:"intitule",select:"*, departements!inner(nom, faculte_id), profiles(nom, prenom)",search:["code","intitule"],fields:[{key:"code",label:"Code"},{key:"intitule",label:"Intitulé"},{key:"diplome",label:"Diplôme",kind:"enum"},{key:"departement_id",label:"Département",kind:"relation",relation:"departements"},{key:"duree_annees",label:"Durée (années)",kind:"number",min:1},{key:"description",label:"Description",kind:"textarea",optional:true},{key:"responsable_id",label:"Responsable",kind:"relation",relation:"profiles",optional:true}]},
  niveaux: {title:"Niveaux",singular:"un niveau",url:"/niveaux",label:"libelle",select:"*, formations!inner(intitule, departement_id, departements!inner(faculte_id))",search:["code","libelle"],fields:[{key:"code",label:"Code"},{key:"libelle",label:"Libellé"},{key:"formation_id",label:"Formation",kind:"relation",relation:"formations"},{key:"ordre",label:"Ordre",kind:"number",min:1}]},
  classes: {title:"Classes",singular:"une classe",url:"/classes",label:"nom",select:"*, niveaux!inner(code, libelle, formation_id, formations!inner(departement_id, departements!inner(faculte_id))), annees_academiques(libelle)",search:["nom"],fields:[{key:"nom",label:"Nom"},{key:"niveau_id",label:"Niveau",kind:"relation",relation:"niveaux"},{key:"annee_academique_id",label:"Année académique",kind:"relation",relation:"annees_academiques"},{key:"capacite",label:"Capacité",kind:"number",min:1,optional:true}]},
  matieres: {title:"Matières / UE",singular:"une matière / UE",url:"/matieres",label:"intitule",select:"*, niveaux!inner(code, libelle, formation_id, formations!inner(departement_id, departements!inner(faculte_id)))",search:["code_ue","intitule"],fields:[{key:"code_ue",label:"Code UE"},{key:"intitule",label:"Intitulé"},{key:"credits",label:"Crédits",kind:"number",min:1},{key:"coefficient",label:"Coefficient",kind:"number",min:0.01,decimal:true},{key:"semestre",label:"Semestre",kind:"number",min:1},{key:"volume_horaire",label:"Volume horaire",kind:"number",min:0},{key:"niveau_id",label:"Niveau",kind:"relation",relation:"niveaux"}]},
};
export function scalar(value: unknown): string { return typeof value === "string" || typeof value === "number" ? String(value) : ""; }
export function relationLabel(row: AcademicRow, relation: AcademicEntity | "profiles"): string {
  const value = row[relation];
  if (!value || typeof value !== "object" || Array.isArray(value)) return "—";
  const record = z.record(z.string(), z.unknown()).parse(value);
  if (relation === "profiles") return `${scalar(record["prenom"])} ${scalar(record["nom"])}`.trim() || "—";
  return scalar(record[ACADEMIC_CONFIG[relation].label]) || scalar(record["code"]) || "—";
}
export function academicError(code: string | undefined): string {
  if (code === "23503") return "Cette suppression est refusée : des éléments liés utilisent encore cet élément. Supprimez ou réaffectez ces éléments d’abord.";
  if (code === "23505") return "Un élément avec ce code, ce libellé ou cette combinaison existe déjà.";
  if (code === "23514") return "Vérifiez les dates et les valeurs numériques saisies.";
  if (code === "42501") return "Vous n’avez pas les droits nécessaires pour cette opération.";
  return "L’opération n’a pas pu être effectuée. Vérifiez les informations et réessayez.";
}
export function academicHead(title: string) { const description = `Consultez et gérez ${title.toLowerCase()} de la structure académique GESTUNIV.`; return {meta:[{title:`${title} | GESTUNIV`},{name:"description",content:description},{property:"og:title",content:`${title} | GESTUNIV`},{property:"og:description",content:description},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary_large_image"}]}; }
