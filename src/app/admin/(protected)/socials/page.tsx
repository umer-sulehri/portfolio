import { CrudPageWrapper } from "@/components/admin/CrudPageWrapper";
export const dynamic = "force-dynamic";
export default function AdminSocialsPage() {
  return <CrudPageWrapper moduleKey="social_links" permission="profile:manage" />;
}
