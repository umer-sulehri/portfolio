import { CrudPageWrapper } from "@/components/admin/CrudPageWrapper";
export const dynamic = "force-dynamic";
export default function AdminExperiencesPage() {
  return <CrudPageWrapper moduleKey="experiences" permission="experiences:manage" />;
}
