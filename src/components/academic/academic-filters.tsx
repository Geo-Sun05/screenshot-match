import { RelationPicker } from "@/components/academic/relation-picker";
import type { AcademicEntity, AcademicSearch } from "@/lib/academic";
export function AcademicFilters({ entity, search, onChange }: { entity: AcademicEntity; search: AcademicSearch; onChange: (patch: Partial<AcademicSearch>) => void }) {
  const depth = entity === "departements" ? 1 : entity === "formations" ? 2 : entity === "niveaux" ? 3 : entity === "classes" || entity === "matieres" ? 4 : 0;
  if (!depth) return null;
  return <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
    <RelationPicker entity="facultes" label="Filtrer par faculté" optional value={search.faculte} onChange={(faculte) => onChange({faculte,departement:"",formation:"",niveau:"",page:1})} />
    {depth>=2 && <RelationPicker entity="departements" label="Filtrer par département" optional value={search.departement} filters={{faculte:search.faculte}} onChange={(departement) => onChange({departement,formation:"",niveau:"",page:1})} />}
    {depth>=3 && <RelationPicker entity="formations" label="Filtrer par formation" optional value={search.formation} filters={{faculte:search.faculte,departement:search.departement}} onChange={(formation) => onChange({formation,niveau:"",page:1})} />}
    {depth>=4 && <RelationPicker entity="niveaux" label="Filtrer par niveau" optional value={search.niveau} filters={{faculte:search.faculte,departement:search.departement,formation:search.formation}} onChange={(niveau) => onChange({niveau,page:1})} />}
  </div>;
}
