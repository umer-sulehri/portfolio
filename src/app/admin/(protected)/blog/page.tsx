import { CrudPageWrapper } from "@/components/admin/CrudPageWrapper";
export const dynamic = "force-dynamic";
export default function AdminBlogPage() {
  return <CrudPageWrapper moduleKey="blog_posts" permission="blog:manage" />;
}
