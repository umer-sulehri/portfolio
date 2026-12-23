"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Film, Image as ImageIcon, Play, X, ZoomIn } from "lucide-react";
import { RevealBlock, SectionHeader } from "./EditorialMotion";
import type { MediaAlbum, MediaAsset, SectionSetting } from "@/types/cms";

function getVideoEmbedSrc(asset: MediaAsset): string {
  const raw = asset.embed_url || asset.public_url;
  if (asset.source_type === "youtube") {
    const match = raw.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{6,})/);
    if (match?.[1]) return `https://www.youtube.com/embed/${match[1]}?autoplay=1`;
  }
  if (asset.source_type === "vimeo") {
    const match = raw.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (match?.[1]) return `https://player.vimeo.com/video/${match[1]}?autoplay=1`;
  }
  return raw;
}

export function MediaShowcaseSection({
  media,
  albums,
  section,
  showControls = false,
  limit,
}: {
  media: MediaAsset[];
  albums: MediaAlbum[];
  section?: SectionSetting;
  showControls?: boolean;
  limit?: number;
}) {
  const [tab, setTab] = useState<"all" | "image" | "video">("all");
  const [catFilter, setCatFilter] = useState<string>("All");
  const [activeAsset, setActiveAsset] = useState<MediaAsset | null>(null);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(media.map((m) => m.category).filter(Boolean)));
    return ["All", ...cats];
  }, [media]);

  const filteredMedia = useMemo(() => {
    let list = media.filter((m) => m.media_type !== "document");
    if (tab !== "all") list = list.filter((m) => m.media_type === tab);
    if (catFilter !== "All") list = list.filter((m) => m.category === catFilter);
    return typeof limit === "number" ? list.slice(0, limit) : list;
  }, [media, tab, catFilter, limit]);

  return (
    <section
      id="content"
      className="border-b hairline-border py-20 md:py-28 bg-[var(--bg)]"
    >
      <div className="editorial-container space-y-12">
        <RevealBlock>
          <SectionHeader
            eyebrow={section?.subtitle || "10 / CONTENT & GALLERY"}
            title={section?.title || "Visual Archive & Media"}
            description={section?.description}
            ctaLabel={section?.cta_label}
            ctaUrl={section?.cta_url}
          />
        </RevealBlock>

        {/* Albums Strip */}
        {albums.length > 0 ? (
          <div className="space-y-4">
            <h3 className="font-mono-label text-[11px] text-[var(--muted)]">
              Curated Albums
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {albums.map((alb) => (
                <Link
                  key={alb.id}
                  href={`/content/albums/${alb.slug}`}
                  className="group border hairline-border bg-[var(--surface)]/60 p-6 flex flex-col justify-between gap-4 hover:border-[var(--accent)] transition-colors"
                  style={{ borderRadius: "var(--radius-base)" }}
                >
                  {alb.cover_image_url ? (
                    <div className="aspect-[16/10] overflow-hidden border hairline-border bg-[var(--bg)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={alb.cover_image_url}
                        alt={alb.title}
                        className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    </div>
                  ) : null}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono-label text-[var(--accent)]">
                      <span>{alb.category}</span>
                      <span className="text-[var(--muted)]">{alb.event_date}</span>
                    </div>
                    <h4 className="font-display text-2xl text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                      {alb.title}
                    </h4>
                    <p className="text-xs text-[var(--muted)] line-clamp-2">
                      {alb.description}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono-label text-[var(--ink)]">
                    Open Album ↗
                  </span>
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        {showControls ? (
          <div className="flex flex-wrap items-center justify-between gap-4 border-y hairline-border py-4">
            <div className="flex items-center gap-2">
              {(["all", "image", "video"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-mono-label border ${
                    tab === t
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "hairline-border text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {t === "image" ? <ImageIcon className="w-3.5 h-3.5" /> : null}
                  {t === "video" ? <Film className="w-3.5 h-3.5" /> : null}
                  <span>{t === "all" ? "All Media" : t === "image" ? "Photography" : "Videos"}</span>
                </button>
              ))}
            </div>
            {categories.length > 1 ? (
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatFilter(cat)}
                    className={`px-3 py-1 text-[11px] font-mono-label border ${
                      catFilter === cat
                        ? "border-[var(--ink)] text-[var(--ink)]"
                        : "hairline-border text-[var(--muted)]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {filteredMedia.length > 0 ? (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {filteredMedia.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => setActiveAsset(asset)}
                className="break-inside-avoid w-full text-left group border hairline-border bg-[var(--surface)] overflow-hidden block"
                style={{ borderRadius: "var(--radius-base)" }}
              >
                <div className="relative bg-[var(--bg)]">
                  {asset.media_type === "image" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={asset.public_url}
                      alt={asset.alt_text || asset.title}
                      loading="lazy"
                      className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform duration-500"
                    />
                  ) : (
                    <div className="aspect-video flex items-center justify-center bg-black relative">
                      {asset.thumbnail_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={asset.thumbnail_url}
                          alt={asset.title}
                          className="h-full w-full object-cover opacity-75"
                        />
                      ) : null}
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="h-12 w-12 rounded-full bg-[var(--accent)] text-white flex items-center justify-center shadow-lg">
                          <Play className="w-5 h-5 ml-0.5" />
                        </span>
                      </span>
                    </div>
                  )}
                  <span className="absolute top-3 right-3 p-1.5 bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <ZoomIn className="w-4 h-4" />
                  </span>
                </div>
                <div className="p-4 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono-label text-[var(--muted)]">
                    <span>{asset.category}</span>
                    <span>{asset.year}</span>
                  </div>
                  <p className="text-sm font-medium text-[var(--ink)]">
                    {asset.title}
                  </p>
                  {asset.caption ? (
                    <p className="text-xs text-[var(--muted)]">{asset.caption}</p>
                  ) : null}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="border hairline-border bg-[var(--surface)]/40 p-10 text-center space-y-2">
            <p className="font-display text-2xl text-[var(--ink)]">
              Media Archive Ready
            </p>
            <p className="text-sm text-[var(--muted)] max-w-lg mx-auto">
              Upload photographs, event coverage, and product demo videos or link YouTube/Vimeo recordings via Admin → Media Library.
            </p>
          </div>
        )}
      </div>

      {/* Lightbox / Video Modal */}
      {activeAsset ? (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveAsset(null)}
        >
          <div
            className="relative max-w-5xl w-full bg-[var(--surface)] border hairline-border p-4 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b hairline-border pb-3">
              <div>
                <p className="font-mono-label text-[10px] text-[var(--accent)]">
                  {activeAsset.category} · {activeAsset.year}
                </p>
                <h3 className="font-display text-2xl text-[var(--ink)]">
                  {activeAsset.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveAsset(null)}
                aria-label="Close lightbox"
                className="p-2 border hairline-border text-[var(--ink)] hover:border-[var(--accent)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeAsset.media_type === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeAsset.public_url}
                alt={activeAsset.alt_text || activeAsset.title}
                className="max-h-[72vh] w-auto mx-auto object-contain"
              />
            ) : activeAsset.source_type === "youtube" ||
              activeAsset.source_type === "vimeo" ? (
              <div className="aspect-video w-full">
                <iframe
                  src={getVideoEmbedSrc(activeAsset)}
                  title={activeAsset.title}
                  className="w-full h-full border-0"
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <video
                src={activeAsset.public_url}
                controls
                autoPlay
                className="max-h-[72vh] w-full bg-black"
              />
            )}

            {activeAsset.caption || activeAsset.description ? (
              <p className="text-sm text-[var(--muted)]">
                {activeAsset.caption || activeAsset.description}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
