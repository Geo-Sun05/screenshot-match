import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { canReadAcademic, canWriteAcademic } from "@/lib/academic";
export const Route=createFileRoute("/_authenticated/_academic")({beforeLoad:({context})=>{if(!canReadAcademic(context.access.roles))throw redirect({to:"/acces-refuse"});return {academicReadOnly:!canWriteAcademic(context.access.roles)};},component:AcademicLayout});
function AcademicLayout(){return <Outlet/>;}
