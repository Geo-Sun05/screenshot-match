import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { academicProfiles, listAcademic } from "@/lib/academic.functions";
import { ACADEMIC_CONFIG, scalar, type AcademicEntity } from "@/lib/academic";
export type Cascade = { faculte?: string; departement?: string; formation?: string; niveau?: string };
export function RelationPicker({ entity, value, label, onChange, filters = {}, optional = false }: { entity: AcademicEntity | "profiles"; value: string; label: string; onChange: (value: string) => void; filters?: Cascade; optional?: boolean }) {
  const contentId = useId();
  const [open,setOpen] = useState(false);
  const [q,setQ] = useState("");
  const [page,setPage] = useState(1);
  const read = useServerFn(listAcademic);
  const readProfiles = useServerFn(academicProfiles);
  const options = useQuery({queryKey:["academic","options",entity,q,page,filters],enabled:open,queryFn:async () => {
    if (entity === "profiles") return readProfiles({data:{q,page}});
    const result = await read({data:{entity,q,page,...filters}});
    return {rows:result.rows.map((r) => ({id:r.id,label:scalar(r[ACADEMIC_CONFIG[entity].label])})),count:result.count};
  }});
  const selected = useQuery({queryKey:["academic","selected",entity,value],enabled:!!value,queryFn: async () => {
    if (entity === "profiles") return (await readProfiles({data:{id:value}})).rows[0]?.label ?? "Responsable indisponible";
    const row = (await read({data:{entity,id:value}})).rows[0];
    return row ? scalar(row[ACADEMIC_CONFIG[entity].label]) : "Élément indisponible";
  }});
  return <Popover open={open} onOpenChange={setOpen}>
    <PopoverTrigger asChild><Button variant="outline" type="button" role="combobox" aria-label={label} aria-controls={contentId} aria-expanded={open} className="w-full justify-between font-normal"><span className="truncate">{value ? selected.data ?? "Chargement…" : optional ? `Tous / Aucun — ${label}` : `Choisir — ${label}`}</span><ChevronsUpDown className="size-4 shrink-0" /></Button></PopoverTrigger>
    <PopoverContent id={contentId} className="w-80 p-3" align="start">
      <Input aria-label={`Rechercher — ${label}`} placeholder="Rechercher…" maxLength={200} value={q} onChange={(e) => {setQ(e.target.value);setPage(1);}} />
      <div className="my-2 max-h-64 overflow-y-auto">
        {optional && <Button type="button" variant="ghost" className="w-full justify-start" onClick={() => {onChange("");setOpen(false);}}>Tous / Aucun</Button>}
        {options.isPending ? <p className="p-3 text-sm text-muted-foreground">Chargement…</p> : options.error ? <p role="alert" className="p-3 text-sm text-destructive">Chargement impossible. Fermez puis réessayez.</p> : options.data.rows.map((row) => <Button type="button" variant={value===row.id ? "secondary":"ghost"} className="h-auto w-full justify-start whitespace-normal text-left" key={row.id} onClick={() => {onChange(row.id);setOpen(false);}}>{row.label}</Button>)}
        {options.data?.rows.length === 0 && <p className="p-3 text-sm text-muted-foreground">Aucun résultat.</p>}
      </div>
      <div className="flex items-center justify-between gap-2"><Button type="button" variant="outline" size="sm" disabled={page===1} onClick={() => setPage(page-1)}>Précédent</Button><span className="text-xs">{page}</span><Button type="button" variant="outline" size="sm" disabled={!options.data || page*10>=options.data.count} onClick={() => setPage(page+1)}>Suivant</Button></div>
    </PopoverContent>
  </Popover>;
}
