import type { ErrorComponentProps } from "@tanstack/react-router";
import { useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
export function AcademicError({error,reset}:ErrorComponentProps) {
  const router=useRouter();
  return <div role="alert" className="rounded-xl border p-8"><h1 className="mb-3 text-xl font-semibold">Chargement impossible</h1><p className="mb-4 text-sm text-muted-foreground">{error instanceof Error ? error.message:"La page académique n’a pas pu être chargée."}</p><Button onClick={async()=>{await router.invalidate();reset();}}>Réessayer</Button></div>;
}
export function AcademicNotFound() {return <p className="p-8">Cet élément académique est introuvable.</p>;}
