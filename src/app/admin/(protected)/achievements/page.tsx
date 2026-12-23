import { CrudPageWrapper } from "@/components/admin/CrudPageWrapper";
export const dynamic = "force-dynamic";
export default function AdminAchievementsPage() {
  return <CrudPageWrapper moduleKey="achievements" permission="achievements:manage" />;
}
