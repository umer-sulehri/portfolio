"use client";

import React, { useEffect, useState } from "react";
import { Check, Save, Upload } from "lucide-react";
import type { SiteSettings } from "@/types/cms";

export default function AdminSettingsPage() {
  const [site, setSite] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetch("/api/admin/crud/site_settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.items?.[0]) setSite(d.items[0]);
      });
  }, []);

  const uploadAsset = async (field: "logo_image_url" | "favicon_url", file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", "Branding");
    const res = await fetch("/api/admin/media/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.items?.[0] && site) {
      setSite({ ...site, [field]: data.items[0].public_url });
      setToast("Asset uploaded.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!site) return;
    setSaving(true);
    const res = await fetch("/api/admin/crud/site_settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(site),
    });
    setSaving(false);
    if (res.ok) {
      setToast("Website settings saved.");
      setTimeout(() => setToast(""), 3000);
    }
  };

  if (!site) {
    return <p className="text-xs font-mono-label text-[#A3A3A3]">Loading settings...</p>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <p className="font-mono-label text-[11px] text-[#315EAA]">CONFIGURATION</p>
          <h1 className="font-display text-4xl text-[#F5F5F0]">
            Website & Footer Settings
          </h1>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#315EAA] text-white px-6 py-2.5 text-xs font-mono-label"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "Saving..." : "Save Settings"}</span>
        </button>
      </div>

      {toast ? (
        <div className="border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-300 flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      ) : null}

      <div className="border border-[#262626] bg-[#111111] p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
            Site Name
          </label>
          <input
            value={site.site_name}
            onChange={(e) => setSite({ ...site, site_name: e.target.value })}
            className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
            Logo Text
          </label>
          <input
            value={site.logo_text}
            onChange={(e) => setSite({ ...site, logo_text: e.target.value })}
            className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-1.5 md:col-span-2">
          <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
            Site Tagline
          </label>
          <input
            value={site.site_tagline}
            onChange={(e) => setSite({ ...site, site_tagline: e.target.value })}
            className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
            Logo Image URL
          </label>
          <div className="flex gap-2">
            <input
              value={site.logo_image_url}
              onChange={(e) => setSite({ ...site, logo_image_url: e.target.value })}
              className="flex-1 bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
            <label className="inline-flex items-center gap-1 px-3 py-2 border border-[#262626] text-xs cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadAsset("logo_image_url", f);
                }}
              />
            </label>
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
            Favicon URL
          </label>
          <div className="flex gap-2">
            <input
              value={site.favicon_url}
              onChange={(e) => setSite({ ...site, favicon_url: e.target.value })}
              className="flex-1 bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
            <label className="inline-flex items-center gap-1 px-3 py-2 border border-[#262626] text-xs cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadAsset("favicon_url", f);
                }}
              />
            </label>
          </div>
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
            Footer Summary Text
          </label>
          <textarea
            rows={2}
            value={site.footer_text}
            onChange={(e) => setSite({ ...site, footer_text: e.target.value })}
            className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
            Footer Copyright
          </label>
          <input
            value={site.footer_copyright}
            onChange={(e) => setSite({ ...site, footer_copyright: e.target.value })}
            className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
            Public Contact Email (Optional)
          </label>
          <input
            value={site.public_contact_email}
            onChange={(e) =>
              setSite({ ...site, public_contact_email: e.target.value })
            }
            className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
            Canonical Base URL
          </label>
          <input
            value={site.canonical_base_url}
            onChange={(e) =>
              setSite({ ...site, canonical_base_url: e.target.value })
            }
            className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
            Default SEO Title
          </label>
          <input
            value={site.seo_default_title}
            onChange={(e) =>
              setSite({ ...site, seo_default_title: e.target.value })
            }
            className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
          />
        </div>

        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {(
            [
              ["motion_enabled_default", "Animations Enabled by Default"],
              ["show_email_public", "Show Public Email"],
              ["robots_index", "Allow Search Indexing"],
              ["maintenance_mode", "Maintenance Mode"],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center gap-2 border border-[#262626] bg-[#171717] px-3 py-2.5 text-xs"
            >
              <input
                type="checkbox"
                checked={Boolean(site[key])}
                onChange={(e) => setSite({ ...site, [key]: e.target.checked })}
                className="accent-[#315EAA]"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>
    </form>
  );
}
