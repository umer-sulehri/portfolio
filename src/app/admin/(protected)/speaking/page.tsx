import { CrudPageWrapper } from "@/components/admin/CrudPageWrapper";
export const dynamic = "force-dynamic";
export default function AdminSpeakingPage() {
  return <CrudPageWrapper moduleKey="speaking_engagements" permission="speaking:manage" />;
}
