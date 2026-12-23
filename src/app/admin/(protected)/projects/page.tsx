import { CrudPageWrapper } from "@/components/admin/CrudPageWrapper";
export const dynamic = "force-dynamic";
export default function AdminProjectsPage() {
  return <CrudPageWrapper moduleKey="projects" permission="projects:manage" />;
}
