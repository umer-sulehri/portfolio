import { CrudPageWrapper } from "@/components/admin/CrudPageWrapper";
export const dynamic = "force-dynamic";
export default function AdminAlbumsPage() {
  return <CrudPageWrapper moduleKey="media_albums" permission="albums:manage" />;
}
