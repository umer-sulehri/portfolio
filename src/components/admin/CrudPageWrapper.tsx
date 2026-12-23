import React from "react";
import { getCurrentAdmin, hasPermission } from "@/lib/auth/session";
import { MODULE_CONFIGS } from "@/lib/admin/module-configs";
import { EntityCrudManager } from "./EntityCrudManager";
import type { Permission } from "@/types/cms";

export async function CrudPageWrapper({
  moduleKey,
  permission,
}: {
  moduleKey: keyof typeof MODULE_CONFIGS;
  permission: Permission;
}) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, permission)) {
    return (
      <div className="border border-red-500/40 bg-red-500/10 p-8 space-y-2">
        <h1 className="font-display text-3xl text-[#F5F5F0]">Access Restricted</h1>
        <p className="text-sm text-[#A3A3A3]">
          Your role ({admin?.role.name || "Unknown"}) does not have permission ({permission}) to manage this module.
        </p>
      </div>
    );
  }

  const canPublish = hasPermission(admin, "publish:content");
  return (
    <EntityCrudManager
      config={MODULE_CONFIGS[moduleKey]}
      canPublish={canPublish}
    />
  );
}
