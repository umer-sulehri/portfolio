"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  GripVertical,
  Save,
} from "lucide-react";
import type { SectionSetting } from "@/types/cms";

export default function AdminSectionsPage() {
  const [sections, setSections] = useState<SectionSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<SectionSetting | null>(null);
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [toast, setToast] = useState("");
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/crud/section_settings");
    const data = await res.json();
    const list = (data.items || []) as SectionSetting[];
    setSections(list);
    if (!selected && list[0]) setSelected(list[0]);
    setLoading(false);
  }, [selected]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleEnabled = async (sec: SectionSetting) => {
    const res = await fetch("/api/admin/crud/section_settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: sec.id, is_enabled: !sec.is_enabled }),
    });
    if (res.ok) {
      const { item } = await res.json();
      setSections((prev) => prev.map((s) => (s.id === sec.id ? item : s)));
      if (selected?.id === sec.id) setSelected(item);
      notify(`${sec.section_key} ${item.is_enabled ? "enabled" : "hidden"}.`);
    }
  };

  const saveSelected = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const res = await fetch("/api/admin/crud/section_settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(selected),
    });
    if (res.ok) {
      const { item } = await res.json();
      setSections((prev) => prev.map((s) => (s.id === item.id ? item : s)));
      setSelected(item);
      notify("Section settings saved.");
    }
  };

  const persistOrder = async (newList: SectionSetting[]) => {
    setSections(newList);
    await fetch("/api/admin/crud/section_settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reorder",
        orderedIds: newList.map((s) => s.id),
      }),
    });
    notify("Homepage section order updated.");
  };

  const move = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    await persistOrder(copy);
  };

  const onDrop = async (targetIdx: number) => {
    if (dragIdx === null || dragIdx === targetIdx) {
      setDragIdx(null);
      return;
    }
    const copy = [...sections];
    const [moved] = copy.splice(dragIdx, 1);
    copy.splice(targetIdx, 0, moved);
    setDragIdx(null);
    await persistOrder(copy);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <p className="font-mono-label text-[11px] text-[#315EAA]">
            HOMEPAGE BUILDER
          </p>
          <h1 className="font-display text-4xl text-[#F5F5F0]">
            Section Visibility & Ordering
          </h1>
          <p className="text-sm text-[#A3A3A3] mt-1">
            Drag to reorder homepage sections, toggle visibility without deleting data, and customize copy & layouts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowLivePreview((p) => !p)}
          className="inline-flex items-center gap-2 border border-[#262626] bg-[#171717] px-4 py-2 text-xs font-mono-label hover:border-[#315EAA]"
        >
          <Eye className="w-4 h-4 text-[#315EAA]" />
          <span>{showLivePreview ? "Hide Live Preview" : "Show Live Preview"}</span>
        </button>
      </div>

      {toast ? (
        <div className="border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300 flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      ) : null}

      {loading ? (
        <p className="text-xs font-mono-label text-[#A3A3A3]">Loading sections...</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 border border-[#262626] divide-y divide-[#262626] bg-[#111111]">
            {sections.map((sec, idx) => (
              <div
                key={sec.id}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => onDrop(idx)}
                onClick={() => setSelected(sec)}
                className={`p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                  selected?.id === sec.id
                    ? "bg-[#1b2230] border-l-2 border-l-[#315EAA]"
                    : "hover:bg-[#171717]"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <GripVertical className="w-4 h-4 text-[#A3A3A3]/60 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F5F5F0] truncate">
                      {sec.title || sec.section_key}
                    </p>
                    <p className="font-mono-label text-[10px] text-[#A3A3A3]">
                      {sec.section_key} · {sec.layout_variant}
                    </p>
                  </div>
                </div>

                <div
                  className="flex items-center gap-2 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => move(idx, -1)}
                    disabled={idx === 0}
                    className="p-1 border border-[#262626] text-[#A3A3A3] disabled:opacity-30"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(idx, 1)}
                    disabled={idx === sections.length - 1}
                    className="p-1 border border-[#262626] text-[#A3A3A3] disabled:opacity-30"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleEnabled(sec)}
                    className={`px-2.5 py-1 text-[10px] font-mono-label border ${
                      sec.is_enabled
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                        : "border-[#262626] text-[#A3A3A3]"
                    }`}
                  >
                    {sec.is_enabled ? "Visible" : "Hidden"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-7 space-y-6">
            {selected ? (
              <form
                onSubmit={saveSelected}
                className="border border-[#262626] bg-[#111111] p-6 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-[#262626] pb-3">
                  <span className="font-mono-label text-xs text-[#315EAA]">
                    Editing Section: {selected.section_key}
                  </span>
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={selected.is_enabled}
                      onChange={(e) =>
                        setSelected({ ...selected, is_enabled: e.target.checked })
                      }
                      className="accent-[#315EAA]"
                    />
                    <span>Enabled on Homepage</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
                      Section Title
                    </label>
                    <input
                      value={selected.title}
                      onChange={(e) =>
                        setSelected({ ...selected, title: e.target.value })
                      }
                      className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
                      Eyebrow / Subtitle
                    </label>
                    <input
                      value={selected.subtitle}
                      onChange={(e) =>
                        setSelected({ ...selected, subtitle: e.target.value })
                      }
                      className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={selected.description}
                    onChange={(e) =>
                      setSelected({ ...selected, description: e.target.value })
                    }
                    className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
                      Display Limit
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={selected.display_limit}
                      onChange={(e) =>
                        setSelected({
                          ...selected,
                          display_limit: Number(e.target.value) || 6,
                        })
                      }
                      className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
                      CTA Label
                    </label>
                    <input
                      value={selected.cta_label}
                      onChange={(e) =>
                        setSelected({ ...selected, cta_label: e.target.value })
                      }
                      className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
                      CTA URL
                    </label>
                    <input
                      value={selected.cta_url}
                      onChange={(e) =>
                        setSelected({ ...selected, cta_url: e.target.value })
                      }
                      className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 bg-[#315EAA] text-white px-5 py-2.5 text-xs font-mono-label"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Section Settings</span>
                </button>
              </form>
            ) : null}

            {showLivePreview ? (
              <div className="border border-[#262626] bg-[#111111] overflow-hidden">
                <div className="px-4 py-2 border-b border-[#262626] flex items-center justify-between text-[11px] font-mono-label text-[#A3A3A3]">
                  <span>Live Homepage Preview</span>
                  <a href="/" target="_blank" rel="noopener noreferrer" className="text-[#315EAA]">
                    Open Full Tab ↗
                  </a>
                </div>
                <iframe
                  key={toast}
                  src="/"
                  title="Homepage Preview"
                  className="w-full h-[540px] bg-[#080808]"
                />
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
