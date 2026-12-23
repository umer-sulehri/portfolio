"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/auth/setup")
      .then((r) => r.json())
      .then((d) => {
        if (d.needsSetup) {
          router.replace("/admin/setup");
        }
      })
      .catch(() => {});
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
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
            <Lock className="w-4 h-4" />
            <span>Protected Control Center</span>
          </div>
          <h1 className="font-display text-4xl">Admin Sign In</h1>
          <p className="text-xs text-[#A3A3A3]">
            Sign in to manage portfolio content, media, sections, and appearance.
          </p>
        </div>

        {error ? (
          <div className="border border-red-500/50 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="block font-mono-label text-[10px] text-[#A3A3A3]"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@yourdomain.com"
              className="w-full bg-[#171717] border border-[#262626] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#315EAA]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block font-mono-label text-[10px] text-[#A3A3A3]"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#171717] border border-[#262626] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#315EAA]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#315EAA] text-white py-3 text-xs font-mono-label hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Verifying..." : "Sign In"}
          </button>
        </form>

        <div className="pt-2 border-t border-[#262626] flex justify-between text-xs text-[#A3A3A3]">
          <Link href="/" className="hover:text-white">
            ← Return to Public Site
          </Link>
          <Link href="/admin/setup" className="hover:text-white">
            Initial Setup
          </Link>
        </div>
      </div>
    </div>
  );
}
