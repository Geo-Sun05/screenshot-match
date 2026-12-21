import { useState } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AcademicForm } from "@/components/academic/academic-form";
import { AcademicFilters } from "@/components/academic/academic-filters";
import { academicQuery } from "@/lib/academic.queries";
import { activateAcademicYear, deleteAcademic } from "@/lib/academic.functions";
import { ACADEMIC_CONFIG, scalar, relationLabel, type AcademicEntity, type AcademicRow, type AcademicSearch } from "@/lib/academic";
export function AcademicPage({entity,search,onChange,readOnly}: {entity:AcademicEntity;search:AcademicSearch;onChange:(patch:Partial<AcademicSearch>)=>void;readOnly:boolean}) {
  const config=ACADEMIC_CONFIG[entity];
  const {data} = useSuspenseQuery(academicQuery(entity,search));
  const client=useQueryClient();
  const [form,setForm]=useState<{row:AcademicRow|null}|null>(null);
  const [action,setAction]=useState<{row:AcademicRow;kind:"delete"|"activate"}|null>(null);
  const remove=useServerFn(deleteAcademic);
  const activate=useServerFn(activateAcademicYear);
  const mutation=useMutation({mutationFn:async () => {if(!action) throw new Error("Sélectionnez un élément.");return action.kind === "delete" ? remove({data:{entity,id:action.row.id}}):activate({data:{id:action.row.id}});},onSuccess:async () => {await client.invalidateQueries({queryKey:["academic"]});setAction(null);toast.success("Opération effectuée.");}});
  const columns=config.fields.filter((field)=>field.kind!=="textarea");
  return <div className="mx-auto max-w-7xl">
    <PageHeader eyebrow="STRUCTURE ACADÉMIQUE" title={config.title} description={readOnly ? "Consultez la structure de l’université. Votre accès est en lecture seule.":"Organisez la structure de l’université et gérez les éléments associés."} action={!readOnly && <Button onClick={()=>setForm({row:null})}><Plus />Ajouter</Button>} />
    {readOnly && <Badge variant="secondary" className="mb-4">Lecture seule — Direction</Badge>}
    <Card className="mb-5 shadow-elegant"><CardContent className="space-y-3 p-4"><Input aria-label={`Rechercher — ${config.title}`} placeholder="Rechercher par code ou libellé…" maxLength={200} value={search.q} onChange={(e)=>onChange({q:e.target.value,page:1})}/><AcademicFilters entity={entity} search={search} onChange={onChange}/></CardContent></Card>
    <Card className="overflow-hidden shadow-elegant"><CardContent className="p-0"><Table><TableHeader><TableRow>{columns.map((field)=><TableHead key={field.key} aria-sort={search.sort===field.key ? search.desc ? "descending":"ascending":"none"}>{field.kind==="relation" ? field.label : <Button variant="ghost" size="sm" onClick={()=>onChange({sort:field.key,desc:search.sort===field.key ? !search.desc:false,page:1})}>{field.label}{search.sort===field.key && (search.desc ? <ArrowDown className="size-3"/>:<ArrowUp className="size-3"/>)}</Button>}</TableHead>)}{entity==="annees_academiques" && <TableHead>Statut</TableHead>}{!readOnly && <TableHead className="text-right">Actions</TableHead>}</TableRow></TableHeader>
    <TableBody>{data.rows.map((row)=><TableRow key={row.id}>{columns.map((field)=><TableCell key={field.key} className="max-w-64 whitespace-normal py-4">{field.relation ? relationLabel(row,field.relation):scalar(row[field.key]) || "—"}</TableCell>)}{entity==="annees_academiques" && <TableCell>{row["active"] ? <Badge className="bg-success/10 text-success" variant="secondary">Active</Badge>:<Badge variant="outline">Inactive</Badge>}</TableCell>}{!readOnly && <TableCell><div className="flex justify-end gap-1"><Button variant="ghost" size="sm" onClick={()=>setForm({row})}><Pencil className="size-4"/>Modifier</Button><Button variant="ghost" size="sm" className="text-destructive" onClick={()=>{mutation.reset();setAction({row,kind:"delete"});}}><Trash2 className="size-4"/>Supprimer</Button>{entity==="annees_academiques" && !row["active"] && <Button variant="outline" size="sm" onClick={()=>{mutation.reset();setAction({row,kind:"activate"});}}>Définir comme active</Button>}</div></TableCell>}</TableRow>)}{!data.rows.length && <TableRow><TableCell colSpan={columns.length+2} className="py-14 text-center text-muted-foreground">Aucun élément ne correspond à ces critères.</TableCell></TableRow>}</TableBody></Table></CardContent></Card>
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted-foreground">{data.count} résultat{data.count>1 ? "s":""} · Page {data.page} sur {Math.max(1,Math.ceil(data.count/10))}</p><div className="flex gap-2"><Button variant="outline" disabled={data.page<=1} onClick={()=>onChange({page:data.page-1})}>Précédent</Button><Button variant="outline" disabled={data.page*10>=data.count} onClick={()=>onChange({page:data.page+1})}>Suivant</Button></div></div>
    {form && <AcademicForm entity={entity} row={form.row} onClose={()=>setForm(null)}/>}
    <Dialog open={!!action} onOpenChange={(open)=>{if(!open&&!mutation.isPending)setAction(null);}}><DialogContent><DialogHeader><DialogTitle>{action?.kind==="activate" ? "Définir l’année active":"Confirmer la suppression"}</DialogTitle><DialogDescription>{action?.kind==="activate" ? "Cette année remplacera l’année actuellement active.":"Cette action est définitive. Les éléments possédant des liens ne peuvent pas être supprimés."}</DialogDescription></DialogHeader><p className="text-sm font-semibold">{scalar(action?.row[config.label])}</p>{mutation.error && <p role="alert" className="text-sm text-destructive">{mutation.error.message}</p>}<DialogFooter><Button variant="outline" disabled={mutation.isPending} onClick={()=>setAction(null)}>Annuler</Button><Button variant={action?.kind==="delete" ? "destructive":"default"} disabled={mutation.isPending} onClick={()=>mutation.mutate()}>{mutation.isPending ? "Traitement…":"Confirmer"}</Button></DialogFooter></DialogContent></Dialog>
  </div>;
}
