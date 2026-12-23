"use client";

import React, { useEffect, useState } from "react";
import { Check, Plus, Save, Trash2, Upload } from "lucide-react";
import type { AboutBlock, HeroSettings, PositioningPillar, Profile } from "@/types/cms";

export default function AdminProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/crud/profiles")
      .then((r) => r.json())
      .then((d) => {
        if (d.items?.[0]) setProfile(d.items[0]);
      });
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const handleImageUpload = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", "Profile");
    const res = await fetch("/api/admin/media/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.items?.[0] && profile) {
      setProfile({ ...profile, profile_image_url: data.items[0].public_url });
      notify("Profile image uploaded.");
    } else {
      setError(data.error || "Upload failed");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setError("");
    const res = await fetch("/api/admin/crud/profiles", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error || "Failed to update profile");
    } else {
      setProfile(data.item);
      notify("Hero & Profile changes saved.");
    }
  };

  if (!profile) {
    return (
      <p className="text-xs font-mono-label text-[#A3A3A3]">
        Loading profile configuration...
      </p>
    );
  }

  const hs: HeroSettings = profile.hero_settings || ({} as HeroSettings);
  const positioningPillars = (profile.positioning_pillars || []).map((pillar) => ({
    ...pillar,
    highlights: Array.isArray(pillar.highlights)
      ? pillar.highlights
      : typeof (pillar as unknown as { highlights?: unknown }).highlights === "string"
      ? ((pillar as unknown as { highlights: string }).highlights).split("\n").filter(Boolean)
      : [],
  }));

  const updateHero = (patch: Partial<HeroSettings>) => {
    setProfile({ ...profile, hero_settings: { ...hs, ...patch } });
  };

  const updatePillar = (idx: number, patch: Partial<PositioningPillar>) => {
    const next = [...(profile.positioning_pillars || [])];
    next[idx] = { ...next[idx], ...patch };
    setProfile({ ...profile, positioning_pillars: next });
  };

  const updateAboutBlock = (idx: number, patch: Partial<AboutBlock>) => {
    const next = [...(profile.about_blocks || [])];
    next[idx] = { ...next[idx], ...patch };
    setProfile({ ...profile, about_blocks: next });
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <p className="font-mono-label text-[11px] text-[#315EAA]">
            BRAND & IDENTITY
          </p>
          <h1 className="font-display text-4xl text-[#F5F5F0]">
            Hero, Brand & About Editor
          </h1>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#315EAA] text-white px-6 py-2.5 text-xs font-mono-label disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "Saving..." : "Save All Changes"}</span>
        </button>
      </div>

      {toast ? (
        <div className="border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300 flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      ) : null}

      {error ? (
        <div className="border border-red-500/50 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
          {error}
        </div>
      ) : null}

      {/* Core Identity */}
      <section className="border border-[#262626] bg-[#111111] p-6 space-y-5">
        <h2 className="font-display text-2xl">Personal Brand & Hero Copy</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Full Name
            </label>
            <input
              value={profile.full_name}
              onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Location
            </label>
            <input
              value={profile.location}
              onChange={(e) => setProfile({ ...profile, location: e.target.value })}
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Professional Headline
            </label>
            <input
              value={profile.headline}
              onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Subheadline / Roles Strip
            </label>
            <input
              value={profile.subheadline}
              onChange={(e) => setProfile({ ...profile, subheadline: e.target.value })}
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Tagline
            </label>
            <input
              value={profile.tagline}
              onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Short Introduction
            </label>
            <textarea
              rows={3}
              value={profile.short_bio}
              onChange={(e) => setProfile({ ...profile, short_bio: e.target.value })}
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Availability Status
            </label>
            <select
              value={profile.availability_status}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  availability_status: e.target.value as Profile["availability_status"],
                })
              }
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            >
              <option value="available">Available</option>
              <option value="selective">Selective</option>
              <option value="unavailable">Unavailable</option>
              <option value="hidden">Hidden</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Availability Text
            </label>
            <input
              value={profile.availability_text}
              onChange={(e) =>
                setProfile({ ...profile, availability_text: e.target.value })
              }
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Profile Portrait Image
            </label>
            <div className="flex gap-2">
              <input
                value={profile.profile_image_url}
                onChange={(e) =>
                  setProfile({ ...profile, profile_image_url: e.target.value })
                }
                placeholder="/uploads/... or https://..."
                className="flex-1 bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
              />
              <label className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#262626] bg-[#171717] text-xs cursor-pointer hover:border-[#315EAA]">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageUpload(f);
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* Hero Layout & Controls */}
      <section className="border border-[#262626] bg-[#111111] p-6 space-y-5">
        <h2 className="font-display text-2xl">Hero Layout, CTAs & Element Visibility</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Hero Layout
            </label>
            <select
              value={hs.layout}
              onChange={(e) =>
                updateHero({ layout: e.target.value as HeroSettings["layout"] })
              }
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            >
              <option value="editorial-split">Editorial Split</option>
              <option value="centered-monolith">Centered Monolith</option>
              <option value="asymmetric-statement">Asymmetric Statement</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Image Position
            </label>
            <select
              value={hs.imagePosition}
              onChange={(e) =>
                updateHero({
                  imagePosition: e.target.value as HeroSettings["imagePosition"],
                })
              }
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            >
              <option value="right">Right</option>
              <option value="left">Left</option>
              <option value="hidden">Hidden</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Background Style
            </label>
            <select
              value={hs.backgroundStyle}
              onChange={(e) =>
                updateHero({
                  backgroundStyle: e.target.value as HeroSettings["backgroundStyle"],
                })
              }
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            >
              <option value="editorial-lines">Editorial Lines</option>
              <option value="obsidian-grid">Obsidian Grid</option>
              <option value="subtle-radial">Subtle Accent Radial</option>
              <option value="pure-noir">Pure Solid</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Headline Scale
            </label>
            <select
              value={hs.headlineSize}
              onChange={(e) =>
                updateHero({
                  headlineSize: e.target.value as HeroSettings["headlineSize"],
                })
              }
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            >
              <option value="display">Editorial Display</option>
              <option value="large">Large</option>
              <option value="standard">Standard</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Primary CTA Label
            </label>
            <input
              value={hs.primaryCtaLabel}
              onChange={(e) => updateHero({ primaryCtaLabel: e.target.value })}
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Primary CTA URL
            </label>
            <input
              value={hs.primaryCtaUrl}
              onChange={(e) => updateHero({ primaryCtaUrl: e.target.value })}
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Secondary CTA Label
            </label>
            <input
              value={hs.secondaryCtaLabel}
              onChange={(e) => updateHero({ secondaryCtaLabel: e.target.value })}
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Secondary CTA URL
            </label>
            <input
              value={hs.secondaryCtaUrl}
              onChange={(e) => updateHero({ secondaryCtaUrl: e.target.value })}
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(
            [
              ["showProfileImage", "Show Profile Image"],
              ["showAvailability", "Show Availability"],
              ["showLocation", "Show Location"],
              ["showPillars", "Show 3 Pillars"],
              ["showPrimaryCta", "Show Primary CTA"],
              ["showSecondaryCta", "Show Secondary CTA"],
              ["showResumeCta", "Show Resume Button"],
              ["showSocials", "Show Social Links"],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center gap-2 border border-[#262626] bg-[#171717] px-3 py-2.5 text-xs"
            >
              <input
                type="checkbox"
                checked={Boolean(hs[key])}
                onChange={(e) => updateHero({ [key]: e.target.checked })}
                className="accent-[#315EAA]"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* Three Pillars */}
      <section className="border border-[#262626] bg-[#111111] p-6 space-y-5">
        <h2 className="font-display text-2xl">Three Core Identity Pillars</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {positioningPillars.map((pillar, idx) => (
            <div key={pillar.key} className="border border-[#262626] bg-[#171717] p-4 space-y-3">
              <input
                value={pillar.title}
                onChange={(e) => updatePillar(idx, { title: e.target.value })}
                className="w-full bg-[#111111] border border-[#262626] px-3 py-2 text-sm font-medium"
              />
              <textarea
                rows={3}
                value={pillar.description}
                onChange={(e) => updatePillar(idx, { description: e.target.value })}
                className="w-full bg-[#111111] border border-[#262626] px-3 py-2 text-xs"
              />
              <textarea
                rows={3}
                value={(Array.isArray(pillar.highlights) ? pillar.highlights : []).join("\n")}
                onChange={(e) =>
                  updatePillar(idx, {
                    highlights: e.target.value
                      .split("\n")
                      .map((x) => x.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="One highlight per line"
                className="w-full bg-[#111111] border border-[#262626] px-3 py-2 text-xs"
              />
            </div>
          ))}
        </div>
      </section>

      {/* About Story & Subsections */}
      <section className="border border-[#262626] bg-[#111111] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl">About Storytelling & Subsections</h2>
          <button
            type="button"
            onClick={() =>
              setProfile({
                ...profile,
                about_blocks: [
                  ...(profile.about_blocks || []),
                  {
                    id: `block-${Date.now()}`,
                    title: "New Subsection",
                    subtitle: "",
                    content: "",
                    isEnabled: true,
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 border border-[#262626] px-3 py-1.5 text-xs font-mono-label hover:border-[#315EAA]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Subsection</span>
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              About Lead Intro
            </label>
            <textarea
              rows={2}
              value={profile.about_intro}
              onChange={(e) => setProfile({ ...profile, about_intro: e.target.value })}
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Full Story
            </label>
            <textarea
              rows={5}
              value={profile.about_story}
              onChange={(e) => setProfile({ ...profile, about_story: e.target.value })}
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
                Philosophy Quote
              </label>
              <textarea
                rows={3}
                value={profile.about_philosophy}
                onChange={(e) =>
                  setProfile({ ...profile, about_philosophy: e.target.value })
                }
                className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
                Personal Mission
              </label>
              <textarea
                rows={3}
                value={profile.about_mission}
                onChange={(e) =>
                  setProfile({ ...profile, about_mission: e.target.value })
                }
                className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
                Future Vision
              </label>
              <textarea
                rows={3}
                value={profile.about_vision}
                onChange={(e) =>
                  setProfile({ ...profile, about_vision: e.target.value })
                }
                className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {(profile.about_blocks || []).map((b, idx) => (
              <div key={b.id} className="border border-[#262626] bg-[#171717] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={b.isEnabled}
                      onChange={(e) =>
                        updateAboutBlock(idx, { isEnabled: e.target.checked })
                      }
                    />
                    <span>Enabled</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setProfile({
                        ...profile,
                        about_blocks: profile.about_blocks.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  value={b.title}
                  onChange={(e) => updateAboutBlock(idx, { title: e.target.value })}
                  placeholder="Block title"
                  className="w-full bg-[#111111] border border-[#262626] px-2.5 py-1.5 text-sm"
                />
                <input
                  value={b.subtitle || ""}
                  onChange={(e) => updateAboutBlock(idx, { subtitle: e.target.value })}
                  placeholder="Subtitle"
                  className="w-full bg-[#111111] border border-[#262626] px-2.5 py-1.5 text-xs"
                />
                <textarea
                  rows={3}
                  value={b.content}
                  onChange={(e) => updateAboutBlock(idx, { content: e.target.value })}
                  placeholder="Content"
                  className="w-full bg-[#111111] border border-[#262626] px-2.5 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </form>
  );
}
