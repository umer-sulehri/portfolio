import React from "react";
import { redirect } from "next/navigation";
import { getAdminUserCount } from "@/lib/db/repository";
import { getCurrentAdmin, isPreviewModeActive } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const adminCount = await getAdminUserCount();
  if (adminCount === 0) {
    redirect("/admin/setup");
  }

  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const previewMode = await isPreviewModeActive();

  return (
    <AdminShell
      user={admin.user}
      role={admin.role}
      permissions={admin.permissions}
      initialPreviewMode={previewMode}
    >
      {children}
    </AdminShell>
  );
}
