import { redirect } from "next/navigation";

/** Replaced by the Homepage & Site screen. Kept so old bookmarks work. */
export default function Page() {
  redirect("/admin/site?tab=look");
}
