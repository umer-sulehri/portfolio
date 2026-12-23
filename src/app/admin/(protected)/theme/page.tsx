"use client";

import React, { useEffect, useState } from "react";
import { Check, Save } from "lucide-react";
import type { ThemeSettings } from "@/types/cms";

const PRESETS: Record<string, Partial<ThemeSettings>> = {
  "editorial-noir": {
    active_preset: "editorial-noir",
    mode: "dark",
    bg_color: "#080808",
    surface_color: "#171717",
    text_primary: "#F5F5F0",
    text_secondary: "#A3A3A3",
    accent_color: "#315EAA",
    border_color: "#262626",
    font_display: "Instrument Serif",
    font_sans: "Inter",
  },
  "cobalt-obsidian": {
    active_preset: "cobalt-obsidian",
    mode: "dark",
    bg_color: "#05070d",
    surface_color: "#0f1524",
    text_primary: "#F4F6FA",
    text_secondary: "#94A3B8",
    accent_color: "#3B82F6",
    border_color: "#1E293B",
    font_display: "Playfair Display",
    font_sans: "Manrope",
  },
  "alabaster-light": {
    active_preset: "alabaster-light",
    mode: "light",
    bg_color: "#F6F4EF",
    surface_color: "#ECE8DF",
    text_primary: "#121212",
    text_secondary: "#595954",
    accent_color: "#315EAA",
    border_color: "#D6D1C6",
    font_display: "Instrument Serif",
    font_sans: "Inter",
  },
  "monochrome-ink": {
    active_preset: "monochrome-ink",
    mode: "dark",
    bg_color: "#000000",
    surface_color: "#121212",
    text_primary: "#FFFFFF",
    text_secondary: "#999999",
    accent_color: "#FFFFFF",
    border_color: "#222222",
    font_display: "Cormorant Garamond",
    font_sans: "Manrope",
  },
  "green-accent": {
    active_preset: "green-accent",
    mode: "light",
    bg_color: "#F9FBF9",
    surface_color: "#FFFFFF",
    text_primary: "#121212",
    text_secondary: "#595954",
    accent_color: "#52C878",
    border_color: "#D1E7DD",
    font_display: "Instrument Serif",
    font_sans: "Inter",
  },
};

export default function AdminThemePage() {
  const [theme, setTheme] = useState<ThemeSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetch("/api/admin/crud/theme_settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.items?.[0]) setTheme(d.items[0]);
      });
  }, []);

  const applyPreset = (key: string) => {
    if (!theme) return;
    setTheme({ ...theme, ...PRESETS[key] });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!theme) return;
    setSaving(true);
    const res = await fetch("/api/admin/crud/theme_settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(theme),
    });
    setSaving(false);
    if (res.ok) {
      setToast("Theme & appearance saved. Refresh public pages to view.");
      setTimeout(() => setToast(""), 3500);
    }
  };

  if (!theme) {
    return <p className="text-xs font-mono-label text-[#A3A3A3]">Loading theme settings...</p>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <p className="font-mono-label text-[11px] text-[#315EAA]">APPEARANCE</p>
          <h1 className="font-display text-4xl text-[#F5F5F0]">
            Theme & Design System
          </h1>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#315EAA] text-white px-6 py-2.5 text-xs font-mono-label"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "Saving..." : "Save Appearance"}</span>
        </button>
      </div>

      {toast ? (
        <div className="border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300 flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      ) : null}

      {/* Presets */}
      <section className="space-y-3">
        <p className="font-mono-label text-[11px] text-[#A3A3A3]">
          Design Presets
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(PRESETS).map(([key, preset]) => (
            <button
              key={key}
              type="button"
              onClick={() => applyPreset(key)}
              className={`text-left border p-4 space-y-3 transition-colors ${
                theme.active_preset === key
                  ? "border-[#315EAA] bg-[#171717]"
                  : "border-[#262626] bg-[#111111] hover:border-[#315EAA]/60"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-5 w-5 border border-white/20"
                  style={{ backgroundColor: preset.bg_color }}
                />
                <span
                  className="h-5 w-5 border border-white/20"
                  style={{ backgroundColor: preset.surface_color }}
                />
                <span
                  className="h-5 w-5 border border-white/20"
                  style={{ backgroundColor: preset.accent_color }}
                />
              </div>
              <div className="font-mono-label text-xs">{key}</div>
              <p className="text-[11px] text-[#A3A3A3]">
                {preset.font_display} + {preset.font_sans} ({preset.mode})
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Colors */}
      <section className="border border-[#262626] bg-[#111111] p-6 space-y-5">
        <h2 className="font-display text-2xl">Color Tokens</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {(
            [
              ["bg_color", "Background"],
              ["surface_color", "Surface"],
              ["text_primary", "Primary Text"],
              ["text_secondary", "Secondary Text"],
              ["accent_color", "Accent Color"],
              ["border_color", "Hairline Border"],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="space-y-1.5">
              <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
                {label}
              </label>
              <div className="flex items-center gap-2 border border-[#262626] bg-[#171717] px-2 py-1.5">
                <input
                  type="color"
                  value={theme[key]}
                  onChange={(e) => setTheme({ ...theme, [key]: e.target.value })}
                  className="h-6 w-8 bg-transparent border-0 cursor-pointer"
                />
                <input
                  value={theme[key]}
                  onChange={(e) => setTheme({ ...theme, [key]: e.target.value })}
                  className="w-full bg-transparent text-xs font-mono-label"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Typography & Layout */}
      <section className="border border-[#262626] bg-[#111111] p-6 space-y-5">
        <h2 className="font-display text-2xl">Typography, Spacing & Navigation Style</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Display Serif Font
            </label>
            <select
              value={theme.font_display}
              onChange={(e) => setTheme({ ...theme, font_display: e.target.value })}
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            >
              <option value="Instrument Serif">Instrument Serif</option>
              <option value="Playfair Display">Playfair Display</option>
              <option value="Cormorant Garamond">Cormorant Garamond</option>
              <option value="Inter">Inter (Sans Display)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Body Sans Font
            </label>
            <select
              value={theme.font_sans}
              onChange={(e) => setTheme({ ...theme, font_sans: e.target.value })}
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            >
              <option value="Inter">Inter</option>
              <option value="Manrope">Manrope</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Border Radius
            </label>
            <select
              value={theme.border_radius}
              onChange={(e) =>
                setTheme({
                  ...theme,
                  border_radius: e.target.value as ThemeSettings["border_radius"],
                })
              }
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            >
              <option value="sharp">Sharp Editorial (0px)</option>
              <option value="subtle">Subtle (4px)</option>
              <option value="rounded">Rounded (12px)</option>
              <option value="pill">Soft Pill (24px)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Navigation Appearance
            </label>
            <select
              value={theme.nav_style}
              onChange={(e) =>
                setTheme({
                  ...theme,
                  nav_style: e.target.value as ThemeSettings["nav_style"],
                })
              }
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            >
              <option value="sticky-minimal">Sticky Minimal</option>
              <option value="floating-pill">Floating Pill</option>
              <option value="static-editorial">Static Editorial</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Button Style
            </label>
            <select
              value={theme.button_style}
              onChange={(e) =>
                setTheme({
                  ...theme,
                  button_style: e.target.value as ThemeSettings["button_style"],
                })
              }
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            >
              <option value="editorial-outline">Editorial Contrast</option>
              <option value="solid-accent">Solid Accent</option>
              <option value="minimal-underline">Minimal Underline</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Animation Speed
            </label>
            <select
              value={theme.animation_speed}
              onChange={(e) =>
                setTheme({
                  ...theme,
                  animation_speed: e.target.value as ThemeSettings["animation_speed"],
                })
              }
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            >
              <option value="subtle">Subtle Editorial</option>
              <option value="fluid">Fluid</option>
              <option value="none">Disabled</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Container Max Width
            </label>
            <input
              value={theme.container_max_width}
              onChange={(e) =>
                setTheme({ ...theme, container_max_width: e.target.value })
              }
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Color Mode
            </label>
            <select
              value={theme.mode}
              onChange={(e) =>
                setTheme({
                  ...theme,
                  mode: e.target.value as ThemeSettings["mode"],
                })
              }
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            >
              <option value="dark">Dark Mode</option>
              <option value="light">Light Mode</option>
            </select>
          </div>
        </div>
      </section>
    </form>
  );
}
