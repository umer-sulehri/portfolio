import { CrudPageWrapper } from "@/components/admin/CrudPageWrapper";
export const dynamic = "force-dynamic";
export default function AdminEducationPage() {
  return <CrudPageWrapper moduleKey="education" permission="education:manage" />;
}
