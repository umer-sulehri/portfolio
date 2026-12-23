import { CrudPageWrapper } from "@/components/admin/CrudPageWrapper";
export const dynamic = "force-dynamic";
export default function AdminEventsPage() {
  return <CrudPageWrapper moduleKey="events" permission="events:manage" />;
}
