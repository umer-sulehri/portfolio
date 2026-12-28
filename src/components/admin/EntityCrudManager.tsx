"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Edit3,
  Eye,
  GripVertical,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { uploadMedia } from "@/lib/admin/upload";
import { LinesTextarea } from "./LinesTextarea";
import type { ModuleConfig } from "@/lib/admin/module-configs";

type Row = Record<string, unknown> & { id: string };

const EMPTY_LINES: string[] = [];

export function EntityCrudManager({
  config,
  canPublish = true,
}: {
  config: ModuleConfig;
  canPublish?: boolean;
}) {
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [editingItem, setEditingItem] = useState<Row | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formState, setFormState] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);

  const [relations, setRelations] = useState<
    Record<string, Array<{ id: string; label: string }>>
  >({});
  const [mediaAssets, setMediaAssets] = useState<
    Array<{ id: string; title: string; public_url: string; media_type: string }>
  >([]);
  const [mediaPickerKey, setMediaPickerKey] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/crud/${config.entity}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to load records.");
      } else {
        setItems(data.items || []);
      }
    } catch {
      setError("Network error while loading records.");
    } finally {
      setLoading(false);
    }
  }, [config.entity]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  useEffect(() => {
    const relationFields = config.fields.filter(
      (f) => f.type === "relation" && f.relationEntity
    );
    const hasMedia = config.fields.some((f) => f.type === "media_url");

    for (const rf of relationFields) {
      if (!rf.relationEntity) continue;
      fetch(`/api/admin/crud/${rf.relationEntity}`)
        .then((r) => r.json())
        .then((d) => {
          const list = (d.items || []).map((row: Record<string, unknown>) => ({
            id: String(row.id),
            label: String(row[rf.relationLabelKey || "title"] || row.id),
          }));
          setRelations((prev) => ({ ...prev, [rf.relationEntity!]: list }));
        })
        .catch(() => {});
    }

    if (hasMedia) {
      fetch("/api/admin/crud/media_assets")
        .then((r) => r.json())
        .then((d) => setMediaAssets(d.items || []))
        .catch(() => {});
    }
  }, [config.fields]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (config.hasStatus && statusFilter !== "all") {
        if (item.status !== statusFilter) return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const titleVal = String(item[config.titleKey] || "").toLowerCase();
        const subVal = config.subtitleKey
          ? String(item[config.subtitleKey] || "").toLowerCase()
          : "";
        return titleVal.includes(q) || subVal.includes(q);
      }
      return true;
    });
  }, [items, config, statusFilter, search]);

  const openCreate = () => {
    setIsCreating(true);
    setEditingItem(null);
    setFormState({ ...config.defaultValues });
  };

  const openEdit = (item: Row) => {
    setIsCreating(false);
    setEditingItem(item);
    setFormState({ ...item });
  };

  const closeModal = () => {
    setIsCreating(false);
    setEditingItem(null);
    setFormState({});
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = { ...formState };
      if (!canPublish && payload.status === "published") {
        payload.status = "draft";
      }

      const method = isCreating ? "POST" : "PATCH";
      if (!isCreating && editingItem) {
        payload.id = editingItem.id;
      }

      const res = await fetch(`/api/admin/crud/${config.entity}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Save failed.");
      } else {
        showToast(
          isCreating
            ? `${config.singular} created.`
            : `${config.singular} updated.`
        );
        closeModal();
        await fetchItems();
      }
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(`Delete this ${config.singular.toLowerCase()}?`)) return;
    const res = await fetch(`/api/admin/crud/${config.entity}?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast(`${config.singular} deleted.`);
      setSelectedIds((s) => s.filter((x) => x !== id));
      await fetchItems();
    } else {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "Delete failed.");
    }
  };

  const handleDuplicate = async (item: Row) => {
    const clone: Record<string, unknown> = { ...item };
    delete clone.id;
    delete clone.created_at;
    delete clone.updated_at;
    delete clone.published_at;
    clone[config.titleKey] = `${String(item[config.titleKey])} (Copy)`;
    if (config.slugKey && item[config.slugKey]) {
      clone[config.slugKey] = `${String(item[config.slugKey])}-copy-${Date.now().toString().slice(-4)}`;
    }
    if (config.hasStatus) clone.status = "draft";

    const res = await fetch(`/api/admin/crud/${config.entity}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(clone),
    });
    if (res.ok) {
      showToast(`${config.singular} duplicated as draft.`);
      await fetchItems();
    }
  };

  const handleQuickStatus = async (item: Row, status: string) => {
    const res = await fetch(`/api/admin/crud/${config.entity}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, status }),
    });
    if (res.ok) {
      showToast(`Status updated to ${status}.`);
      await fetchItems();
    } else {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "Status update failed.");
    }
  };

  const handleBulkAction = async (
    action: "published" | "draft" | "archived" | "delete"
  ) => {
    if (selectedIds.length === 0) return;
    if (action === "delete") {
      if (!window.confirm(`Delete ${selectedIds.length} selected items?`)) return;
      const res = await fetch(`/api/admin/crud/${config.entity}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "bulk_delete", ids: selectedIds }),
      });
      if (res.ok) {
        setSelectedIds([]);
        showToast("Selected items deleted.");
        await fetchItems();
      }
      return;
    }

    const res = await fetch(`/api/admin/crud/${config.entity}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "bulk_status",
        ids: selectedIds,
        status: action,
      }),
    });
    if (res.ok) {
      setSelectedIds([]);
      showToast(`Updated ${selectedIds.length} items to ${action}.`);
      await fetchItems();
    }
  };

  const persistOrder = async (newList: Row[]) => {
    setItems(newList);
    await fetch(`/api/admin/crud/${config.entity}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reorder",
        orderedIds: newList.map((x) => x.id),
      }),
    });
    showToast("Order saved.");
  };

  const moveItem = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    await persistOrder(copy);
  };

  const handleDrop = async (targetIdx: number) => {
    if (dragIndex === null || dragIndex === targetIdx) {
      setDragIndex(null);
      return;
    }
    const copy = [...items];
    const [moved] = copy.splice(dragIndex, 1);
    copy.splice(targetIdx, 0, moved);
    setDragIndex(null);
    await persistOrder(copy);
  };

  const handlePreview = async (item: Row) => {
    await fetch("/api/admin/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: true }),
    });
    const prefix = config.previewUrlPrefix || "/";
    const target =
      prefix.endsWith("/") && config.slugKey && item[config.slugKey]
        ? `${prefix}${String(item[config.slugKey])}`
        : prefix;
    window.open(target, "_blank", "noopener,noreferrer");
  };

  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const handleInlineFileUpload = async (fieldKey: string, files: File[], append = false) => {
    setUploadingKey(fieldKey);
    setError("");
    const { items: uploaded, errors } = await uploadMedia(files, { category: config.title });
    setUploadingKey(null);
    if (errors.length) setError(errors.join("; "));
    if (!uploaded.length) return;
    setFormState((prev) => ({
      ...prev,
      [fieldKey]: append
        ? [...(Array.isArray(prev[fieldKey]) ? (prev[fieldKey] as string[]) : []), ...uploaded.map((u) => u.public_url)]
        : uploaded[0].public_url,
    }));
    setMediaAssets((prev) => [...uploaded, ...prev]);
    showToast("File uploaded and attached. Save to keep it.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <h1 className="font-display text-4xl text-[#F5F5F0]">
            {config.title}
          </h1>
          <p className="text-sm text-[#A3A3A3] mt-1">{config.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#315EAA] text-white px-5 py-2.5 text-xs font-mono-label hover:opacity-90 transition-opacity self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New {config.singular}</span>
        </button>
      </div>

      {toast ? (
        <div className="border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300 flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      ) : null}

      {error ? (
        <div className="border border-red-500/50 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      ) : null}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#A3A3A3] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${config.title.toLowerCase()}...`}
              className="w-full bg-[#171717] border border-[#262626] pl-9 pr-3 py-2 text-xs text-[#F5F5F0] focus:outline-none focus:border-[#315EAA]"
            />
          </div>

          {config.hasStatus ? (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#171717] border border-[#262626] px-3 py-2 text-xs text-[#F5F5F0] focus:outline-none focus:border-[#315EAA]"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
              <option value="archived">Archived</option>
            </select>
          ) : null}
        </div>

        {selectedIds.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#A3A3A3] mr-1">
              {selectedIds.length} selected:
            </span>
            {config.hasStatus && canPublish ? (
              <button
                type="button"
                onClick={() => handleBulkAction("published")}
                className="px-3 py-1.5 text-[11px] font-mono-label border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10"
              >
                Publish
              </button>
            ) : null}
            {config.hasStatus ? (
              <>
                <button
                  type="button"
                  onClick={() => handleBulkAction("draft")}
                  className="px-3 py-1.5 text-[11px] font-mono-label border border-[#262626] text-[#F5F5F0] hover:bg-[#171717]"
                >
                  Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkAction("archived")}
                  className="px-3 py-1.5 text-[11px] font-mono-label border border-[#262626] text-[#A3A3A3] hover:bg-[#171717]"
                >
                  Archive
                </button>
              </>
            ) : null}
            <button
              type="button"
              onClick={() => handleBulkAction("delete")}
              className="px-3 py-1.5 text-[11px] font-mono-label border border-red-500/40 text-red-300 hover:bg-red-500/10"
            >
              Delete
            </button>
          </div>
        ) : null}
      </div>

      {/* Table / Cards List */}
      {loading ? (
        <div className="border border-[#262626] bg-[#111111] p-12 text-center text-xs font-mono-label text-[#A3A3A3]">
          Loading {config.title.toLowerCase()}...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="border border-[#262626] bg-[#111111] p-12 text-center space-y-3">
          <p className="font-display text-2xl text-[#F5F5F0]">
            No {config.title} found
          </p>
          <p className="text-xs text-[#A3A3A3]">
            Create your first {config.singular.toLowerCase()} using the button above.
          </p>
        </div>
      ) : (
        <div className="border border-[#262626] divide-y divide-[#262626] bg-[#111111]">
          {filteredItems.map((item, idx) => {
            const isChecked = selectedIds.includes(item.id);
            const titleText = String(item[config.titleKey] || item.id);
            const subText = config.subtitleKey
              ? String(item[config.subtitleKey] || "")
              : "";
            const status = String(item.status || "");

            return (
              <div
                key={item.id}
                draggable={config.hasOrdering && !search && statusFilter === "all"}
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(idx)}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#171717]/70 transition-colors"
              >
                <div className="flex items-start md:items-center gap-3 min-w-0">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds((s) => [...s, item.id]);
                      } else {
                        setSelectedIds((s) => s.filter((x) => x !== item.id));
                      }
                    }}
                    aria-label={`Select ${titleText}`}
                    className="mt-1 md:mt-0 accent-[#315EAA]"
                  />

                  {config.hasOrdering && !search && statusFilter === "all" ? (
                    <span
                      className="cursor-grab text-[#A3A3A3]/60 hover:text-[#F5F5F0]"
                      title="Drag to reorder"
                    >
                      <GripVertical className="w-4 h-4" />
                    </span>
                  ) : null}

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-[#F5F5F0] truncate">
                        {titleText}
                      </span>
                      {config.hasStatus && status ? (
                        <span
                          className={`px-2 py-0.5 text-[10px] font-mono-label border ${
                            status === "published"
                              ? "border-emerald-500/40 text-emerald-300 bg-emerald-500/10"
                              : status === "draft"
                              ? "border-amber-500/40 text-amber-300 bg-amber-500/10"
                              : "border-[#262626] text-[#A3A3A3]"
                          }`}
                        >
                          {status}
                        </span>
                      ) : null}
                      {config.hasFeatured && item.is_featured ? (
                        <span className="px-2 py-0.5 text-[10px] font-mono-label border border-[#315EAA] text-[#6d9be8]">
                          Featured
                        </span>
                      ) : null}
                      {item.is_active === true && config.entity === "resumes" ? (
                        <span className="px-2 py-0.5 text-[10px] font-mono-label border border-emerald-500/40 text-emerald-300">
                          Active CV
                        </span>
                      ) : null}
                    </div>
                    {subText ? (
                      <p className="text-xs text-[#A3A3A3] truncate mt-0.5">
                        {subText}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {config.hasOrdering && !search && statusFilter === "all" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 border border-[#262626] text-[#A3A3A3] hover:text-white disabled:opacity-30"
                        title="Move up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, 1)}
                        disabled={idx === filteredItems.length - 1}
                        className="p-1.5 border border-[#262626] text-[#A3A3A3] hover:text-white disabled:opacity-30"
                        title="Move down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : null}

                  {config.hasStatus && status !== "published" && canPublish ? (
                    <button
                      type="button"
                      onClick={() => handleQuickStatus(item, "published")}
                      className="px-2.5 py-1.5 text-[10px] font-mono-label border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10"
                    >
                      Publish
                    </button>
                  ) : null}

                  {config.hasStatus && status === "published" ? (
                    <button
                      type="button"
                      onClick={() => handleQuickStatus(item, "draft")}
                      className="px-2.5 py-1.5 text-[10px] font-mono-label border border-[#262626] text-[#A3A3A3] hover:text-white"
                    >
                      Unpublish
                    </button>
                  ) : null}

                  {config.entity === "events" && item.registration_open ? (
                    <Link
                      href={`/admin/registrations?event=${item.id}`}
                      className="px-2.5 py-1.5 text-[11px] font-mono-label border border-[#315EAA] text-[#F5F5F0]"
                    >
                      Registrations
                    </Link>
                  ) : null}

                  {config.previewUrlPrefix ? (
                    <button
                      type="button"
                      onClick={() => handlePreview(item)}
                      className="p-1.5 border border-[#262626] text-[#A3A3A3] hover:text-white"
                      title="Preview"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => handleDuplicate(item)}
                    className="p-1.5 border border-[#262626] text-[#A3A3A3] hover:text-white"
                    title="Duplicate"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-mono-label border border-[#262626] text-[#F5F5F0] hover:border-[#315EAA]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 border border-[#262626] text-red-400/80 hover:border-red-500/60 hover:text-red-300"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {isCreating || editingItem ? (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-3xl max-h-[90vh] bg-[#111111] border border-[#262626] flex flex-col">
            <div className="px-6 py-4 border-b border-[#262626] flex items-center justify-between">
              <h2 className="font-display text-2xl text-[#F5F5F0]">
                {isCreating ? `New ${config.singular}` : `Edit ${config.singular}`}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="p-1 text-[#A3A3A3] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-5"
            >
              {config.fields.map((field) => {
                const value = formState[field.key];
                const colSpan =
                  field.fullWidth || field.type === "textarea" || field.type === "string_array"
                    ? "md:col-span-2"
                    : "";

                if (field.type === "boolean") {
                  return (
                    <label
                      key={field.key}
                      className="flex items-center gap-3 border border-[#262626] bg-[#171717] px-4 py-3 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(value)}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            [field.key]: e.target.checked,
                          }))
                        }
                        className="accent-[#315EAA]"
                      />
                      <span className="text-xs text-[#F5F5F0]">
                        {field.label}
                        {field.helpText ? <span className="block text-[#A3A3A3] mt-0.5">{field.helpText}</span> : null}
                      </span>
                    </label>
                  );
                }

                if (field.type === "select") {
                  return (
                    <div key={field.key} className={`space-y-1.5 ${colSpan}`}>
                      <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
                        {field.label}
                      </label>
                      <select
                        value={String(value || "")}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            [field.key]: e.target.value,
                          }))
                        }
                        className="w-full bg-[#171717] border border-[#262626] px-3 py-2.5 text-sm text-[#F5F5F0]"
                      >
                        {(field.options || []).map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }

                if (field.type === "relation") {
                  const opts = relations[field.relationEntity || ""] || [];
                  return (
                    <div key={field.key} className={`space-y-1.5 ${colSpan}`}>
                      <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
                        {field.label}
                      </label>
                      <select
                        value={String(value || "")}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            [field.key]: e.target.value || null,
                          }))
                        }
                        className="w-full bg-[#171717] border border-[#262626] px-3 py-2.5 text-sm text-[#F5F5F0]"
                      >
                        <option value="">None</option>
                        {opts.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }

                if (field.type === "string_array") {
                  const inputCls = "w-full bg-[#171717] border border-[#262626] px-3 py-2.5 text-sm text-[#F5F5F0]";
                  return (
                    <div key={field.key} className={`space-y-1.5 ${colSpan}`}>
                      <div className="flex items-center justify-between gap-3">
                        <label htmlFor={`f-${field.key}`} className="block font-mono-label text-[10px] text-[#A3A3A3]">
                          {field.label}
                        </label>
                        {field.key === "gallery_urls" ? (
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#262626] bg-[#171717] text-xs cursor-pointer hover:border-[#315EAA]">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{uploadingKey === field.key ? "Uploading..." : "Add photos"}</span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              className="hidden"
                              onChange={(e) => {
                                const files = Array.from(e.target.files || []);
                                e.target.value = "";
                                if (files.length) handleInlineFileUpload(field.key, files, true);
                              }}
                            />
                          </label>
                        ) : null}
                      </div>
                      <LinesTextarea
                        key={`${editingItem?.id ?? "new"}-${field.key}`}
                        id={`f-${field.key}`}
                        value={Array.isArray(value) ? (value as string[]) : EMPTY_LINES}
                        onChange={(lines) => setFormState((prev) => ({ ...prev, [field.key]: lines }))}
                        className={inputCls}
                        {...(field.placeholder ? { placeholder: field.placeholder } : {})}
                      />
                      {field.helpText ? <p className="text-xs text-[#A3A3A3]">{field.helpText}</p> : null}
                    </div>
                  );
                }

                if (field.type === "textarea") {
                  return (
                    <div key={field.key} className={`space-y-1.5 ${colSpan}`}>
                      <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
                        {field.label}
                      </label>
                      <textarea
                        rows={4}
                        required={field.required}
                        value={String(value || "")}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            [field.key]: e.target.value,
                          }))
                        }
                        className="w-full bg-[#171717] border border-[#262626] px-3 py-2.5 text-sm text-[#F5F5F0]"
                      />
                    </div>
                  );
                }

                if (field.type === "media_url") {
                  return (
                    <div key={field.key} className={`space-y-1.5 ${colSpan}`}>
                      <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
                        {field.label}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required={field.required}
                          value={String(value || "")}
                          onChange={(e) =>
                            setFormState((s) => ({
                              ...s,
                              [field.key]: e.target.value,
                            }))
                          }
                          placeholder="/uploads/... or https://..."
                          className="flex-1 bg-[#171717] border border-[#262626] px-3 py-2 text-sm text-[#F5F5F0]"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#262626] bg-[#171717] text-xs cursor-pointer hover:border-[#315EAA]">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingKey === field.key ? "Uploading..." : "Upload"}</span>
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleInlineFileUpload(field.key, [file]);
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setMediaPickerKey(
                              mediaPickerKey === field.key ? null : field.key
                            )
                          }
                          className="px-3 py-2 border border-[#262626] text-xs hover:border-[#315EAA]"
                        >
                          Library
                        </button>
                      </div>

                      {mediaPickerKey === field.key ? (
                        <div className="border border-[#262626] bg-[#080808] p-3 max-h-44 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {mediaAssets.length === 0 ? (
                            <p className="col-span-full text-xs text-[#A3A3A3]">
                              No media in library yet. Use Upload above.
                            </p>
                          ) : (
                            mediaAssets.map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  setFormState((s) => ({
                                    ...s,
                                    [field.key]: m.public_url,
                                  }));
                                  setMediaPickerKey(null);
                                }}
                                className="text-left border border-[#262626] p-2 hover:border-[#315EAA] text-[11px] truncate"
                              >
                                {m.title}
                              </button>
                            ))
                          )}
                        </div>
                      ) : null}
                    </div>
                  );
                }

                return (
                  <div key={field.key} className={`space-y-1.5 ${colSpan}`}>
                    <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
                      {field.label}
                    </label>
                    <input
                      id={`f-${field.key}`}
                      type={field.type === "number" || field.type === "date" ? field.type : "text"}
                      min={field.type === "number" ? 0 : undefined}
                      required={field.required}
                      placeholder={field.placeholder}
                      value={String(value ?? "")}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          [field.key]:
                            field.type === "number"
                              ? Number(e.target.value)
                              : e.target.value,
                        }))
                      }
                      className="w-full bg-[#171717] border border-[#262626] px-3 py-2.5 text-sm text-[#F5F5F0] [color-scheme:dark]"
                    />
                    {field.helpText ? <p className="text-xs text-[#A3A3A3]">{field.helpText}</p> : null}
                  </div>
                );
              })}

              <div className="md:col-span-2 pt-4 border-t border-[#262626] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 text-xs font-mono-label border border-[#262626] text-[#A3A3A3] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 text-xs font-mono-label bg-[#315EAA] text-white hover:opacity-90 disabled:opacity-50"
                >
                  {saving ? "Saving..." : `Save ${config.singular}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
