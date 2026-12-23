"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Film, Image as ImageIcon, Plus, Search, Trash2, Upload } from "lucide-react";
import type { MediaAlbum, MediaAsset } from "@/types/cms";

export default function AdminMediaLibraryPage() {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [usageMap, setUsageMap] = useState<Record<string, string[]>>({});
  const [albums, setAlbums] = useState<MediaAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [uploadCategory, setUploadCategory] = useState("General");
  const [uploadAlbumId, setUploadAlbumId] = useState("");

  // External Video / YouTube / Vimeo embed modal
  const [showEmbedForm, setShowEmbedForm] = useState(false);
  const [embedTitle, setEmbedTitle] = useState("");
  const [embedSource, setEmbedSource] = useState<"youtube" | "vimeo" | "external">("youtube");
  const [embedUrl, setEmbedUrl] = useState("");
  const [embedCategory, setEmbedCategory] = useState("Product Showcases");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    const [mediaRes, albumRes] = await Promise.all([
      fetch("/api/admin/media/upload"),
      fetch("/api/admin/crud/media_albums"),
    ]);
    const mediaData = await mediaRes.json();
    const albumData = await albumRes.json();
    setAssets(mediaData.items || []);
    setUsageMap(mediaData.usageMap || {});
    setAlbums(albumData.items || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    setError("");
    const fd = new FormData();
    Array.from(fileList).forEach((f) => fd.append("files", f));
    fd.append("category", uploadCategory);
    if (uploadAlbumId) fd.append("albumId", uploadAlbumId);

    const res = await fetch("/api/admin/media/upload", {
      method: "POST",
      body: fd,
    });
    const data = await res.json();
    setUploading(false);
    if (!res.ok) {
      setError(data.error || "Upload failed");
    } else {
      notify(`Uploaded ${data.items?.length || 0} asset(s).`);
      if (data.errors?.length) setError(data.errors.join("; "));
      await load();
    }
  };

  const handleEmbedCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/crud/media_assets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: embedTitle,
        media_type: "video",
        source_type: embedSource,
        embed_url: embedUrl,
        public_url: embedUrl,
        category: embedCategory,
        year: String(new Date().getFullYear()),
        status: "published",
      }),
    });
    if (res.ok) {
      setShowEmbedForm(false);
      setEmbedTitle("");
      setEmbedUrl("");
      notify("External video added to Media Library.");
      await load();
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    const usedIn = usageMap[asset.id] || [];
    const msg =
      usedIn.length > 0
        ? `This asset is referenced in: ${usedIn.join(", ")}. Delete anyway?`
        : `Delete "${asset.title}" permanently?`;
    if (!window.confirm(msg)) return;
    const res = await fetch(`/api/admin/media/upload?id=${asset.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      notify("Media asset deleted.");
      await load();
    }
  };

  const updateMeta = async (asset: MediaAsset, patch: Partial<MediaAsset>) => {
    const res = await fetch("/api/admin/crud/media_assets", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: asset.id, ...patch }),
    });
    if (res.ok) {
      notify("Asset updated.");
      await load();
    }
  };

  const filtered = useMemo(() => {
    return assets.filter((a) => {
      if (typeFilter !== "all" && a.media_type !== typeFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          a.title.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.caption.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [assets, typeFilter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <p className="font-mono-label text-[11px] text-[#315EAA]">MEDIA & ASSETS</p>
          <h1 className="font-display text-4xl text-[#F5F5F0]">Media Library</h1>
          <p className="text-sm text-[#A3A3A3] mt-1">
            Upload photographs, videos, and PDFs or register YouTube/Vimeo embeds. Track asset usage across your portfolio.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowEmbedForm((v) => !v)}
          className="inline-flex items-center gap-2 border border-[#262626] bg-[#171717] px-4 py-2 text-xs font-mono-label hover:border-[#315EAA]"
        >
          <Plus className="w-4 h-4 text-[#315EAA]" />
          <span>Add YouTube / Vimeo Embed</span>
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

      {showEmbedForm ? (
        <form
          onSubmit={handleEmbedCreate}
          className="border border-[#262626] bg-[#111111] p-6 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
        >
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Video Title
            </label>
            <input
              required
              value={embedTitle}
              onChange={(e) => setEmbedTitle(e.target.value)}
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Platform
            </label>
            <select
              value={embedSource}
              onChange={(e) =>
                setEmbedSource(e.target.value as "youtube" | "vimeo" | "external")
              }
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            >
              <option value="youtube">YouTube</option>
              <option value="vimeo">Vimeo</option>
              <option value="external">Direct Video URL</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
              Video URL
            </label>
            <input
              required
              type="url"
              value={embedUrl}
              onChange={(e) => setEmbedUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <input
              value={embedCategory}
              onChange={(e) => setEmbedCategory(e.target.value)}
              placeholder="Category"
              className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="bg-[#315EAA] text-white px-4 py-2 text-xs font-mono-label shrink-0"
            >
              Add
            </button>
          </div>
        </form>
      ) : null}

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className="border border-dashed border-[#315EAA]/60 bg-[#111111] p-8 text-center space-y-4"
      >
        <div className="flex flex-wrap justify-center gap-3">
          <input
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value)}
            placeholder="Category (e.g. Events, Product)"
            className="bg-[#171717] border border-[#262626] px-3 py-1.5 text-xs"
          />
          <select
            value={uploadAlbumId}
            onChange={(e) => setUploadAlbumId(e.target.value)}
            className="bg-[#171717] border border-[#262626] px-3 py-1.5 text-xs"
          >
            <option value="">No Album (General Library)</option>
            {albums.map((a) => (
              <option key={a.id} value={a.id}>
                Album: {a.title}
              </option>
            ))}
          </select>
        </div>

        <label className="inline-flex flex-col items-center gap-2 cursor-pointer">
          <Upload className="w-7 h-7 text-[#315EAA]" />
          <span className="text-sm font-medium text-[#F5F5F0]">
            {uploading
              ? "Uploading and verifying file signatures..."
              : "Drag & drop multiple images, videos, or PDFs here — or click to browse"}
          </span>
          <span className="text-xs text-[#A3A3A3]">
            Validated MIME & magic bytes · Max 10MB images, 100MB videos, 15MB PDFs
          </span>
          <input
            type="file"
            multiple
            accept="image/*,video/mp4,video/webm,video/quicktime,application/pdf"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </label>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="w-4 h-4 text-[#A3A3A3] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search media assets..."
            className="w-full bg-[#171717] border border-[#262626] pl-9 pr-3 py-2 text-xs"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "image", "video", "document"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 text-xs font-mono-label border ${
                typeFilter === t
                  ? "border-[#315EAA] bg-[#315EAA] text-white"
                  : "border-[#262626] text-[#A3A3A3]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-xs font-mono-label text-[#A3A3A3]">Loading assets...</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-[#A3A3A3] py-6">No media assets found.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((asset) => {
            const usedIn = usageMap[asset.id] || [];
            return (
              <div
                key={asset.id}
                className="border border-[#262626] bg-[#111111] flex flex-col justify-between"
              >
                <div className="aspect-video bg-[#080808] border-b border-[#262626] flex items-center justify-center overflow-hidden">
                  {asset.media_type === "image" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={asset.public_url}
                      alt={asset.alt_text || asset.title}
                      className="w-full h-full object-cover"
                    />
                  ) : asset.media_type === "video" ? (
                    <div className="flex flex-col items-center gap-2 text-[#A3A3A3]">
                      <Film className="w-8 h-8 text-[#315EAA]" />
                      <span className="text-[11px] font-mono-label">
                        {asset.source_type} video
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-[#A3A3A3]">
                      <ImageIcon className="w-8 h-8 text-[#315EAA]" />
                      <span className="text-[11px] font-mono-label">PDF Document</span>
                    </div>
                  )}
                </div>

                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between text-[10px] font-mono-label text-[#A3A3A3]">
                    <span>{asset.category}</span>
                    <span>{asset.status}</span>
                  </div>
                  <input
                    defaultValue={asset.title}
                    onBlur={(e) => {
                      if (e.target.value !== asset.title) {
                        updateMeta(asset, { title: e.target.value });
                      }
                    }}
                    className="w-full bg-transparent border-b border-transparent focus:border-[#315EAA] text-sm font-medium text-[#F5F5F0] focus:outline-none"
                  />
                  <input
                    defaultValue={asset.caption}
                    placeholder="Add caption..."
                    onBlur={(e) => {
                      if (e.target.value !== asset.caption) {
                        updateMeta(asset, { caption: e.target.value });
                      }
                    }}
                    className="w-full bg-[#171717] border border-[#262626] px-2.5 py-1.5 text-xs text-[#A3A3A3]"
                  />

                  <div className="text-[11px] text-[#A3A3A3]">
                    {usedIn.length > 0 ? (
                      <span className="text-emerald-400">
                        Used in: {usedIn.join(", ")}
                      </span>
                    ) : (
                      <span>Unused asset</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#262626]">
                    <button
                      type="button"
                      onClick={() =>
                        updateMeta(asset, {
                          status: asset.status === "published" ? "draft" : "published",
                        })
                      }
                      className="text-[11px] font-mono-label text-[#315EAA]"
                    >
                      {asset.status === "published" ? "Set Draft" : "Publish"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(asset)}
                      className="text-red-400 hover:text-red-300"
                      title="Delete asset"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
