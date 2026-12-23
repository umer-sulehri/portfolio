"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Plus, Shield, Trash2 } from "lucide-react";
import { ALL_PERMISSIONS } from "@/lib/db/seed-data";
import type { AdminRole, AdminUser, Permission } from "@/types/cms";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [roles, setRoles] = useState<AdminRole[]>([]);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [roleId, setRoleId] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const load = useCallback(async () => {
    const [uRes, rRes] = await Promise.all([
      fetch("/api/admin/crud/admin_users"),
      fetch("/api/admin/crud/admin_roles"),
    ]);
    if (uRes.ok) {
      const uData = await uRes.json();
      setUsers(uData.items || []);
    }
    if (rRes.ok) {
      const rData = await rRes.json();
      const loadedRoles = (rData.items || []) as AdminRole[];
      setRoles(loadedRoles);
      if (!roleId && loadedRoles[1]) setRoleId(loadedRoles[1].id);
    }
  }, [roleId]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/crud/admin_users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        full_name: fullName,
        password,
        role_id: roleId,
        is_active: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to create user.");
    } else {
      setEmail("");
      setFullName("");
      setPassword("");
      notify("Admin user created.");
      await load();
    }
  };

  const toggleUserActive = async (u: AdminUser) => {
    const res = await fetch("/api/admin/crud/admin_users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, is_active: !u.is_active }),
    });
    if (res.ok) {
      notify("User status updated.");
      await load();
    }
  };

  const deleteUser = async (id: string) => {
    if (!window.confirm("Delete this admin user?")) return;
    const res = await fetch(`/api/admin/crud/admin_users?id=${id}`, {
      method: "DELETE",
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(d.error || "Delete failed");
    } else {
      notify("User deleted.");
      await load();
    }
  };

  const toggleRolePermission = async (role: AdminRole, perm: Permission) => {
    if (role.slug === "super_admin") return;
    const exists = role.permissions.includes(perm);
    const next = exists
      ? role.permissions.filter((p) => p !== perm)
      : [...role.permissions, perm];
    const res = await fetch("/api/admin/crud/admin_roles", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: role.id, permissions: next }),
    });
    if (res.ok) {
      notify(`Updated permissions for ${role.name}.`);
      await load();
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#262626] pb-6">
        <p className="font-mono-label text-[11px] text-[#315EAA]">ACCESS CONTROL</p>
        <h1 className="font-display text-4xl text-[#F5F5F0]">
          Users, Roles & Permissions
        </h1>
      </div>

      {toast ? (
        <div className="border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-300 flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      ) : null}

      {error ? (
        <div className="border border-red-500/50 bg-red-500/10 px-4 py-2 text-xs text-red-300">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={createUser}
          className="lg:col-span-5 border border-[#262626] bg-[#111111] p-6 space-y-4"
        >
          <h2 className="font-display text-2xl">Add Administrator</h2>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full Name"
            className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
          />
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
          />
          <input
            required
            type="password"
            minLength={10}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 10 characters)"
            className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
          />
          <select
            value={roleId}
            onChange={(e) => setRoleId(e.target.value)}
            className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
          >
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-[#315EAA] text-white px-5 py-2.5 text-xs font-mono-label"
          >
            <Plus className="w-4 h-4" />
            <span>Create Admin User</span>
          </button>
        </form>

        <div className="lg:col-span-7 border border-[#262626] bg-[#111111] divide-y divide-[#262626]">
          <div className="p-4 font-mono-label text-[11px] text-[#A3A3A3]">
            Registered Admin Accounts
          </div>
          {users.map((u) => {
            const r = roles.find((x) => x.id === u.role_id);
            return (
              <div
                key={u.id}
                className="p-4 flex items-center justify-between gap-4 text-xs"
              >
                <div>
                  <p className="text-sm font-medium text-[#F5F5F0]">
                    {u.full_name}
                  </p>
                  <p className="text-[#A3A3A3]">
                    {u.email} · {r?.name || u.role_id}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleUserActive(u)}
                    className={`px-2.5 py-1 text-[10px] font-mono-label border ${
                      u.is_active
                        ? "border-emerald-500/40 text-emerald-300"
                        : "border-[#262626] text-[#A3A3A3]"
                    }`}
                  >
                    {u.is_active ? "Active" : "Disabled"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteUser(u.id)}
                    className="text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Roles & Permissions Matrix */}
      <div className="border border-[#262626] bg-[#111111] p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#315EAA]" />
          <h2 className="font-display text-2xl">Role Permission Matrix</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {roles.map((role) => (
            <div key={role.id} className="border border-[#262626] bg-[#171717] p-4 space-y-3">
              <div>
                <h3 className="font-display text-xl text-[#F5F5F0]">
                  {role.name}
                </h3>
                <p className="text-xs text-[#A3A3A3]">{role.description}</p>
              </div>
              <div className="max-h-72 overflow-y-auto space-y-1.5 pt-2 border-t border-[#262626]">
                {ALL_PERMISSIONS.map((perm) => (
                  <label
                    key={perm}
                    className="flex items-center gap-2 text-xs text-[#F5F5F0]/85 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      disabled={role.slug === "super_admin"}
                      checked={
                        role.slug === "super_admin" ||
                        role.permissions.includes(perm)
                      }
                      onChange={() => toggleRolePermission(role, perm)}
                      className="accent-[#315EAA]"
                    />
                    <span className="font-mono-label text-[10px]">{perm}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
