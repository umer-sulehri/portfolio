import { CrudPageWrapper } from "@/components/admin/CrudPageWrapper";
export const dynamic = "force-dynamic";
export default function AdminTestimonialsPage() {
  return <CrudPageWrapper moduleKey="testimonials" permission="testimonials:manage" />;
}
