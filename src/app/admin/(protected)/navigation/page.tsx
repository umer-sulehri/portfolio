import { CrudPageWrapper } from "@/components/admin/CrudPageWrapper";
export const dynamic = "force-dynamic";
export default function AdminNavigationPage() {
  return <CrudPageWrapper moduleKey="navigation_items" permission="navigation:manage" />;
}
