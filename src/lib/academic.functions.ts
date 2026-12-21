import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { ACADEMIC_CONFIG, academicActionSchema, academicError, academicRowSchema, listAcademicSchema, saveAcademicSchema, type AcademicRow } from "@/lib/academic";

export const listAcademic = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => listAcademicSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { assertAcademicAccess } = await import("@/lib/academic.server");
    await assertAcademicAccess(context.supabase, context.userId);
    const config = ACADEMIC_CONFIG[data.entity];
    const sort = config.fields.some((f) => f.key === data.sort && f.kind !== "relation" && f.kind !== "textarea") ? data.sort : config.label;
    let query = context.supabase.from(data.entity).select(config.select, { count: "exact" });
    if (data.id) query = query.eq("id", data.id);
    const term = data.q.replace(/[\\%_]/g, "\\$&").replace(/[,()."]/g, " ");
    if (term) query = query.or(config.search.map((column) => `${column}.ilike.%${term}%`).join(","));
    const e = data.entity;
    if (data.faculte) {
      if (e === "facultes") query = query.eq("id", data.faculte);
      if (e === "departements") query = query.filter("faculte_id", "eq", data.faculte);
      if (e === "formations") query = query.eq("departements.faculte_id", data.faculte);
      if (e === "niveaux") query = query.eq("formations.departements.faculte_id", data.faculte);
      if (e === "classes" || e === "matieres") query = query.eq("niveaux.formations.departements.faculte_id", data.faculte);
    }
    if (data.departement) {
      if (e === "departements") query = query.eq("id", data.departement);
      if (e === "formations") query = query.filter("departement_id", "eq", data.departement);
      if (e === "niveaux") query = query.eq("formations.departement_id", data.departement);
      if (e === "classes" || e === "matieres") query = query.eq("niveaux.formations.departement_id", data.departement);
    }
    if (data.formation) {
      if (e === "formations") query = query.eq("id", data.formation);
      if (e === "niveaux") query = query.filter("formation_id", "eq", data.formation);
      if (e === "classes" || e === "matieres") query = query.eq("niveaux.formation_id", data.formation);
    }
    if (data.niveau) {
      if (e === "niveaux") query = query.eq("id", data.niveau);
      if (e === "classes" || e === "matieres") query = query.filter("niveau_id", "eq", data.niveau);
    }
    query = query.order(sort, { ascending: !data.desc }).order("id");
    const rows: AcademicRow[] = [];
    let page = data.page;
    let count = 0;
    let offset = (page - 1) * 10;
    while (rows.length < 10) {
      const result = await query.range(offset, offset + 10 - rows.length - 1);
      if (result.error) throw new Error("La liste académique n’a pas pu être chargée.");
      count = result.count ?? 0;
      const lastPage = Math.max(1, Math.ceil(count / 10));
      if (page > lastPage) { page = lastPage; offset = (page - 1) * 10; continue; }
      const batch = z.array(academicRowSchema).parse(result.data);
      rows.push(...batch);
      offset += batch.length;
      if (!batch.length || offset >= count) break;
    }
    return { rows, count, page };
  });

export const saveAcademic = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => saveAcademicSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { assertAcademicAccess } = await import("@/lib/academic.server");
    await assertAcademicAccess(context.supabase, context.userId, true);
    // The discriminated input keeps each table's insert and update fields typed.
    let result;
    switch (data.entity) {
      case "annees_academiques": result = data.id ? await context.supabase.from("annees_academiques").update(data.values).eq("id", data.id).select("id").single() : await context.supabase.from("annees_academiques").insert(data.values).select("id").single(); break;
      case "facultes": result = data.id ? await context.supabase.from("facultes").update(data.values).eq("id", data.id).select("id").single() : await context.supabase.from("facultes").insert(data.values).select("id").single(); break;
      case "departements": result = data.id ? await context.supabase.from("departements").update(data.values).eq("id", data.id).select("id").single() : await context.supabase.from("departements").insert(data.values).select("id").single(); break;
      case "formations": result = data.id ? await context.supabase.from("formations").update(data.values).eq("id", data.id).select("id").single() : await context.supabase.from("formations").insert(data.values).select("id").single(); break;
      case "niveaux": result = data.id ? await context.supabase.from("niveaux").update(data.values).eq("id", data.id).select("id").single() : await context.supabase.from("niveaux").insert(data.values).select("id").single(); break;
      case "classes": result = data.id ? await context.supabase.from("classes").update(data.values).eq("id", data.id).select("id").single() : await context.supabase.from("classes").insert(data.values).select("id").single(); break;
      case "matieres": result = data.id ? await context.supabase.from("matieres").update(data.values).eq("id", data.id).select("id").single() : await context.supabase.from("matieres").insert(data.values).select("id").single(); break;
    }
    if (result.error) throw new Error(academicError(result.error.code));
    return result.data;
  });

export const deleteAcademic = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => academicActionSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { assertAcademicAccess } = await import("@/lib/academic.server");
    await assertAcademicAccess(context.supabase, context.userId, true);
    const { data: deleted, error } = await context.supabase.from(data.entity).delete().eq("id", data.id).select("id").single();
    if (error) throw new Error(academicError(error.code));
    return deleted;
  });

export const activateAcademicYear = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { assertAcademicAccess } = await import("@/lib/academic.server");
    await assertAcademicAccess(context.supabase, context.userId, true);
    const { error } = await context.supabase.rpc("definir_annee_active", { _annee_id: data.id });
    if (error) throw new Error(academicError(error.code));
    return { id: data.id };
  });

export const academicProfiles = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ q: z.string().trim().max(200).default(""), page: z.number().int().min(1).default(1), id: z.union([z.literal(""),z.string().uuid()]).default("") }).parse(input))
  .handler(async ({ data, context }) => {
    const { assertAcademicAccess } = await import("@/lib/academic.server");
    await assertAcademicAccess(context.supabase, context.userId, true);
    let query = context.supabase.from("profiles").select("id, nom, prenom", { count: "exact" }).eq("actif", true).order("nom").order("id");
    if (data.id) query = query.eq("id", data.id);
    const term = data.q.replace(/[,()."%_\\]/g, " ");
    if (term) query = query.or(`nom.ilike.%${term}%,prenom.ilike.%${term}%`);
    const { data: rows, error, count } = await query.range((data.page-1)*10, data.page*10-1);
    if (error) throw new Error("La liste des responsables n’a pas pu être chargée.");
    return { rows: (rows ?? []).map((r) => ({id:r.id,label:`${r.prenom} ${r.nom}`.trim()})), count: count ?? 0 };
  });
