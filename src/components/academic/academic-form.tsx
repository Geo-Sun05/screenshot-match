import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Dialog, DialogContent, DialogTitle, DialogHeader, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { RelationPicker } from "@/components/academic/relation-picker";
import { ACADEMIC_CONFIG, saveAcademicSchema, scalar, type AcademicEntity, type AcademicRow } from "@/lib/academic";
import { saveAcademic } from "@/lib/academic.functions";
export function AcademicForm({entity,row,onClose}: {entity:AcademicEntity;row:AcademicRow|null;onClose:()=>void}) {
  const config = ACADEMIC_CONFIG[entity];
  const [values,setValues] = useState<Record<string,string>>(() => Object.fromEntries(config.fields.map((field) => [field.key,scalar(row?.[field.key])])));
  const [errors,setErrors] = useState<Record<string,string>>({});
  const [confirm,setConfirm] = useState(false);
  const client = useQueryClient();
  const save = useServerFn(saveAcademic);
  const mutation = useMutation({mutationFn:save,onSuccess:async () => {await client.invalidateQueries({queryKey:["academic"]});toast.success("Enregistrement effectué.");onClose();}});
  function validate() {
    const raw = Object.fromEntries(config.fields.map((field) => [field.key,field.kind === "number" ? values[field.key] ? Number(values[field.key]) : field.optional ? null : Number.NaN : field.optional && !values[field.key] ? null : values[field.key] ?? ""]));
    const result = saveAcademicSchema.safeParse({entity,id:row?.id ?? null,values:raw});
    if (!result.success) {setErrors(Object.fromEntries(result.error.issues.map((issue) => [String(issue.path[1] ?? "form"),issue.message])));return null;}
    setErrors({});return result.data;
  }
  function submit(event:FormEvent) {event.preventDefault();const parsed=validate();if (!parsed) return;if (row && !confirm) {setConfirm(true);return;}mutation.mutate({data:parsed});}
  return <Dialog open onOpenChange={(open) => {if(!open && !mutation.isPending) onClose();}}><DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl"><DialogHeader><DialogTitle>{row ? "Modifier" : "Ajouter"} {config.singular}</DialogTitle><DialogDescription>{confirm ? "Confirmez l’enregistrement des modifications." : "Les champs marqués d’un astérisque sont obligatoires."}</DialogDescription></DialogHeader>
    <form onSubmit={submit} noValidate className="space-y-4">
      {!confirm && <div className="grid gap-4 sm:grid-cols-2">{config.fields.map((field) => <div key={field.key} className={field.kind === "textarea" ? "space-y-2 sm:col-span-2":"space-y-2"}>
        <Label htmlFor={`academic-${field.key}`}>{field.label}{!field.optional && " *"}</Label>
        {field.kind === "relation" && field.relation ? <RelationPicker entity={field.relation} value={values[field.key] ?? ""} label={field.label} optional={!!field.optional} onChange={(value) => setValues({...values,[field.key]:value})} /> : field.kind === "enum" ? <Select value={values[field.key] ?? ""} onValueChange={(value) => setValues({...values,[field.key]:value})}><SelectTrigger id={`academic-${field.key}`} aria-label={field.label}><SelectValue placeholder="Choisir un diplôme" /></SelectTrigger><SelectContent>{[["licence","Licence"],["master","Master"],["doctorat","Doctorat"],["autre","Autre"]].map(([value,label]) => value && <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select> : field.kind === "textarea" ? <Textarea id={`academic-${field.key}`} value={values[field.key] ?? ""} maxLength={3000} onChange={(e) => setValues({...values,[field.key]:e.target.value})} /> : <Input id={`academic-${field.key}`} type={field.kind === "number" ? "number" : field.kind === "date" ? "date":"text"} value={values[field.key] ?? ""} maxLength={200} min={field.min} step={field.decimal ? "any":field.kind === "number" ? 1:undefined} aria-invalid={!!errors[field.key]} onChange={(e) => setValues({...values,[field.key]:e.target.value})} />}
        {errors[field.key] && <p role="alert" className="text-xs text-destructive">{errors[field.key]}</p>}
      </div>)}</div>}
      {confirm && <div className="rounded-lg border bg-muted/40 p-4 text-sm">Vous allez modifier <strong>{scalar(row?.[config.label])}</strong>.</div>}
      {mutation.error && <p role="alert" className="rounded-lg bg-destructive/5 p-3 text-sm text-destructive">{mutation.error.message}</p>}
      <DialogFooter><Button type="button" variant="outline" disabled={mutation.isPending} onClick={() => confirm ? setConfirm(false):onClose()}>{confirm ? "Retour":"Annuler"}</Button><Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Enregistrement…":confirm ? "Confirmer les modifications":"Enregistrer"}</Button></DialogFooter>
    </form>
  </DialogContent></Dialog>;
}
