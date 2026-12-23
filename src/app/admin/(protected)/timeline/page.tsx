import { CrudPageWrapper } from "@/components/admin/CrudPageWrapper";
export const dynamic = "force-dynamic";
export default function AdminTimelinePage() {
  return <CrudPageWrapper moduleKey="timeline_events" permission="timeline:manage" />;
}
