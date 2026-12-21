import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { AcademicPage } from "@/components/academic/academic-page";
import { AcademicError, AcademicNotFound } from "@/components/academic/academic-errors";
import { academicHead, academicSearchSchema } from "@/lib/academic";
import { academicQuery } from "@/lib/academic.queries";
export const Route=createFileRoute("/_authenticated/_academic/annees-academiques")({
  validateSearch:academicSearchSchema,
  loaderDeps:({search})=>search,
  loader:({context,deps})=>context.queryClient.ensureQueryData(academicQuery("annees_academiques",deps)),
  head:()=>academicHead("Années académiques"),
  errorComponent:AcademicError,notFoundComponent:AcademicNotFound,
  pendingComponent:()=> <p className="p-8 text-muted-foreground">Chargement…</p>,
  component:Page,
});
function Page(){const search=Route.useSearch();const navigate=Route.useNavigate();const {academicReadOnly}=Route.useRouteContext();return <AcademicPage entity="annees_academiques" search={search} readOnly={academicReadOnly} onChange={(patch)=>{navigate({search:(prev)=>({...prev,...patch}),replace:true}).catch(()=>toast.error("La navigation a échoué."));}}/>;}
