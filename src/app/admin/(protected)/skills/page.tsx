"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import type { Skill, SkillCategory } from "@/types/cms";

export default function AdminSkillsPage() {
  const [categories, setCategories] = useState<SkillCategory[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [toast, setToast] = useState("");

  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");

  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillCatId, setNewSkillCatId] = useState("");
  const [newSkillLabel, setNewSkillLabel] = useState("Production");
  const [newSkillDesc, setNewSkillDesc] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const load = useCallback(async () => {
    const [cRes, sRes] = await Promise.all([
      fetch("/api/admin/crud/skill_categories"),
      fetch("/api/admin/crud/skills"),
    ]);
    const cData = await cRes.json();
    const sData = await sRes.json();
    const cats = (cData.items || []) as SkillCategory[];
    setCategories(cats);
    setSkills((sData.items || []) as Skill[]);
    if (!newSkillCatId && cats[0]) setNewSkillCatId(cats[0].id);
  }, [newSkillCatId]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const res = await fetch("/api/admin/crud/skill_categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newCatName,
        slug: newCatName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        description: newCatDesc,
        is_enabled: true,
        sort_order: categories.length + 1,
      }),
    });
    if (res.ok) {
      setNewCatName("");
      setNewCatDesc("");
      notify("Skill category added.");
      await load();
    }
  };

  const toggleCategory = async (cat: SkillCategory) => {
    const res = await fetch("/api/admin/crud/skill_categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: cat.id, is_enabled: !cat.is_enabled }),
    });
    if (res.ok) {
      notify("Category visibility updated.");
      await load();
    }
  };

  const addSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim() || !newSkillCatId) return;
    const res = await fetch("/api/admin/crud/skills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category_id: newSkillCatId,
        name: newSkillName,
        slug: `${newSkillName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-3)}`,
        description: newSkillDesc,
        proficiency_label: newSkillLabel,
        is_enabled: true,
        sort_order: skills.length + 1,
      }),
    });
    if (res.ok) {
      setNewSkillName("");
      setNewSkillDesc("");
      notify("Skill added.");
      await load();
    }
  };

  const deleteSkill = async (id: string) => {
    if (!window.confirm("Delete this skill?")) return;
    const res = await fetch(`/api/admin/crud/skills?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      notify("Skill removed.");
      await load();
    }
  };

  const deleteCategory = async (id: string) => {
    if (!window.confirm("Delete this category and all skills inside it?")) return;
    const res = await fetch(`/api/admin/crud/skill_categories?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      notify("Category deleted.");
      await load();
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#262626] pb-6">
        <p className="font-mono-label text-[11px] text-[#315EAA]">CAPABILITIES</p>
        <h1 className="font-display text-4xl text-[#F5F5F0]">
          Skills & Expertise Manager
        </h1>
        <p className="text-sm text-[#A3A3A3] mt-1">
          Organize skill categories, toggle visibility, and manage proficiency labels without fabricated percentages.
        </p>
      </div>

      {toast ? (
        <div className="border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300 flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add Category */}
        <form
          onSubmit={addCategory}
          className="border border-[#262626] bg-[#111111] p-6 space-y-4"
        >
          <h2 className="font-display text-2xl">Add Skill Category</h2>
          <input
            required
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="Category name (e.g. Cloud Architecture)"
            className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
          />
          <input
            value={newCatDesc}
            onChange={(e) => setNewCatDesc(e.target.value)}
            placeholder="Short description"
            className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-[#315EAA] text-white px-4 py-2 text-xs font-mono-label"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Category</span>
          </button>
        </form>

        {/* Add Skill */}
        <form
          onSubmit={addSkill}
          className="border border-[#262626] bg-[#111111] p-6 space-y-4"
        >
          <h2 className="font-display text-2xl">Add Skill</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={newSkillCatId}
              onChange={(e) => setNewSkillCatId(e.target.value)}
              className="bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              required
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              placeholder="Skill name (e.g. Docker)"
              className="bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
            <input
              value={newSkillLabel}
              onChange={(e) => setNewSkillLabel(e.target.value)}
              placeholder="Label (Production / Core / Leadership)"
              className="bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
            <input
              value={newSkillDesc}
              onChange={(e) => setNewSkillDesc(e.target.value)}
              placeholder="Short context"
              className="bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-[#315EAA] text-white px-4 py-2 text-xs font-mono-label"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Skill</span>
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat) => {
          const catSkills = skills.filter((s) => s.category_id === cat.id);
          return (
            <div
              key={cat.id}
              className="border border-[#262626] bg-[#111111] p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#262626] pb-3">
                <div>
                  <h3 className="font-display text-2xl">{cat.name}</h3>
                  <p className="text-xs text-[#A3A3A3]">{cat.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`px-2.5 py-1 text-[10px] font-mono-label border ${
                      cat.is_enabled
                        ? "border-emerald-500/40 text-emerald-300"
                        : "border-[#262626] text-[#A3A3A3]"
                    }`}
                  >
                    {cat.is_enabled ? "Enabled" : "Hidden"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat.id)}
                    className="text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {catSkills.map((sk) => (
                  <div
                    key={sk.id}
                    className="flex items-center justify-between border border-[#262626] bg-[#171717] px-3.5 py-2 text-xs"
                  >
                    <div>
                      <span className="font-medium text-[#F5F5F0]">
                        {sk.name}
                      </span>
                      {sk.proficiency_label ? (
                        <span className="ml-2 text-[10px] font-mono-label text-[#315EAA]">
                          {sk.proficiency_label}
                        </span>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteSkill(sk.id)}
                      className="text-red-400/80 hover:text-red-300"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
