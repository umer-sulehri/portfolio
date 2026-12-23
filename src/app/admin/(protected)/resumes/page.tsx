import { CrudPageWrapper } from "@/components/admin/CrudPageWrapper";
export const dynamic = "force-dynamic";
export default function AdminResumesPage() {
  return <CrudPageWrapper moduleKey="resumes" permission="resumes:manage" />;
}
