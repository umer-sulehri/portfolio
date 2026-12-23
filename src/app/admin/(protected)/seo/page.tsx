import { CrudPageWrapper } from "@/components/admin/CrudPageWrapper";
export const dynamic = "force-dynamic";
export default function AdminSeoPage() {
  return <CrudPageWrapper moduleKey="seo_pages" permission="seo:manage" />;
}
