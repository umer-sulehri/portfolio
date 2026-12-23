"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Database, ShieldCheck } from "lucide-react";

export default function AdminSetupPage() {
  const router = useRouter();
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);
  const [fullName, setFullName] = useState("Muhammad Umer Sulehri");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [setupToken, setSetupToken] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [dbStatus, setDbStatus] = useState<{
    connected: boolean;
    provider: "supabase" | "sqlite";
    label: string;
    error?: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/auth/setup")
      .then(async (r) => ({ response: r, data: await r.json().catch(() => null) }))
      .then(({ response, data }) => {
        setNeedsSetup(Boolean(data?.needsSetup));
        setDbStatus(data?.database || {
          connected: response.ok,
          provider: "sqlite",
          label: "Local SQLite",
        });
      })
      .catch(() => {
        setNeedsSetup(true);
        setDbStatus({
          connected: false,
          provider: "sqlite",
          label: "Local SQLite",
          error: "Unable to reach the setup API",
        });
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
          setupToken: setupToken || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Setup failed.");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-[#F5F5F0] flex items-center justify-center p-6">
      <div className="w-full max-w-md border border-[#262626] bg-[#111111] p-8 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-[#315EAA] font-mono-label text-[11px]">
            <ShieldCheck className="w-4 h-4" />
            <span>Initial Admin Provisioning</span>
          </div>
          <h1 className="font-display text-4xl">Create Super Admin</h1>
          <p className="text-xs text-[#A3A3A3] leading-relaxed">
            Configure your private administrator account. No default password exists in source code.
          </p>
        </div>

        <div className={`border p-3 flex items-center gap-3 text-xs ${dbStatus?.connected ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : "border-amber-500/40 bg-amber-500/10 text-amber-200"}`}>
          {dbStatus === null ? <Database className="w-4 h-4 animate-pulse" /> : dbStatus.connected ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <div className="min-w-0">
            <p className="font-mono-label text-[10px]">
              {dbStatus === null ? "Checking database connection..." : dbStatus.connected ? "Database connected" : "Database not connected"}
            </p>
            {dbStatus ? (
              <p className="mt-0.5 text-[10px] opacity-80 truncate">
                {dbStatus.label}{dbStatus.error ? ` · ${dbStatus.error}` : ""}
              </p>
            ) : null}
          </div>
        </div>

        {needsSetup === false ? (
          <div className="border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200 space-y-3">
            <p>
              An administrator account already exists. Sign in via the login page, or provide your <code>ADMIN_SETUP_TOKEN</code> below to provision an additional Super Admin.
            </p>
            <Link
              href="/admin/login"
              className="inline-block underline text-white"
            >
              Go to Admin Login →
            </Link>
          </div>
        ) : null}

        {error ? (
          <div className="border border-red-500/50 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Full Name
            </label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-[#171717] border border-[#262626] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#315EAA]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@yourdomain.com"
              className="w-full bg-[#171717] border border-[#262626] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#315EAA]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Strong Password (min 10 chars)
            </label>
            <input
              type="password"
              required
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#171717] border border-[#262626] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#315EAA]"
            />
          </div>

          {needsSetup === false ? (
            <div className="space-y-1.5">
              <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
                ADMIN_SETUP_TOKEN
              </label>
              <input
                type="password"
                value={setupToken}
                onChange={(e) => setSetupToken(e.target.value)}
                className="w-full bg-[#171717] border border-[#262626] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#315EAA]"
              />
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#315EAA] text-white py-3 text-xs font-mono-label hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Provisioning..." : "Create Super Admin & Enter"}
          </button>
        </form>

        <div className="pt-2 border-t border-[#262626] flex justify-between text-xs text-[#A3A3A3]">
          <Link href="/" className="hover:text-white">
            ← Back to Portfolio
          </Link>
          <Link href="/admin/login" className="hover:text-white">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
