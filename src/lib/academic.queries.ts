import { queryOptions } from "@tanstack/react-query";
import { listAcademic } from "@/lib/academic.functions";
import type { AcademicEntity, AcademicSearch } from "@/lib/academic";
export function academicQuery(entity: AcademicEntity, search: AcademicSearch) {
  const safeSearch = { ...search, page: Math.max(1, Math.min(1000000, search.page)), q: search.q.slice(0,200) };
  return queryOptions({queryKey:["academic", entity, safeSearch], queryFn: () => listAcademic({data:{entity, ...safeSearch}})});
}
