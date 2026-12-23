import { CrudPageWrapper } from "@/components/admin/CrudPageWrapper";
export const dynamic = "force-dynamic";
export default function AdminCertificationsPage() {
  return <CrudPageWrapper moduleKey="certifications" permission="certifications:manage" />;
}
