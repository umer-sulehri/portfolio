import React from "react";
import { listRecords } from "@/lib/db/repository";
import { getCurrentAdmin, hasPermission } from "@/lib/auth/session";
import type { ActivityLog } from "@/types/cms";

export const dynamic = "force-dynamic";

export default async function AdminLogsPage() {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, "logs:view")) {
    return (
      <div className="border border-red-500/40 bg-red-500/10 p-8">
        <h1 className="font-display text-3xl">Access Restricted</h1>
      </div>
    );
  }

  const logs = await listRecords<ActivityLog>("activity_logs", { limit: 150 });

  return (
    <div className="space-y-6">
      <div className="border-b border-[#262626] pb-6">
        <p className="font-mono-label text-[11px] text-[#315EAA]">AUDIT TRAIL</p>
        <h1 className="font-display text-4xl text-[#F5F5F0]">
          Security & Activity Logs
        </h1>
      </div>

      <div className="border border-[#262626] bg-[#111111] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#262626] bg-[#171717] font-mono-label text-[10px] text-[#A3A3A3]">
            <tr>
              <th className="p-3.5">Timestamp</th>
              <th className="p-3.5">Actor</th>
              <th className="p-3.5">Action</th>
              <th className="p-3.5">Entity</th>
              <th className="p-3.5">Label</th>
              <th className="p-3.5">IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#262626]">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-[#171717]/60">
                <td className="p-3.5 text-[#A3A3A3] whitespace-nowrap">
                  {new Date(log.created_at).toLocaleString()}
                </td>
                <td className="p-3.5">{log.user_email}</td>
                <td className="p-3.5">
                  <span className="px-2 py-0.5 font-mono-label text-[10px] border border-[#262626] text-[#315EAA]">
                    {log.action}
                  </span>
                </td>
                <td className="p-3.5">{log.entity_type}</td>
                <td className="p-3.5 text-[#A3A3A3]">{log.entity_label}</td>
                <td className="p-3.5 font-mono-label text-[10px] text-[#A3A3A3]">
                  {log.ip_address || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
