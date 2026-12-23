"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";

interface SearchResults {
  projects: Array<{ id: string; slug: string; title: string; category: string }>;
  articles: Array<{ id: string; slug: string; title: string; category: string }>;
  events: Array<{ id: string; slug: string; title: string; display_date: string }>;
  achievements: Array<{ id: string; title: string; display_date: string }>;
  certifications: Array<{ id: string; title: string; issuer: string }>;
  media: Array<{ id: string; title: string; media_type: string }>;
}

export function SearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResults | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !query.trim()) {
      setResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/public/search?q=${encodeURIComponent(query.trim())}`
        );
        if (res.ok) {
          setResults(await res.json());
        }
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [query, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 backdrop-blur-sm pt-20 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search portfolio"
    >
      <div
        className="w-full max-w-2xl border hairline-border bg-[var(--surface)] text-[var(--ink)] shadow-2xl overflow-hidden"
        style={{ borderRadius: "var(--radius-base)" }}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b hairline-border">
          <Search className="w-4 h-4 text-[var(--muted)]" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, events, articles, skills, milestones..."
            className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1 text-[var(--muted)] hover:text-[var(--ink)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-5 space-y-6">
          {!query.trim() ? (
            <p className="text-xs font-mono-label text-[var(--muted)]">
              Type a keyword such as Toolscase, Unova, Kaar4U, DevFest, or Next.js
            </p>
          ) : loading ? (
            <p className="text-xs font-mono-label text-[var(--muted)]">
              Searching archive...
            </p>
          ) : results ? (
            <>
              {results.projects.length > 0 && (
                <div>
                  <h3 className="text-[11px] font-mono-label text-[var(--muted)] mb-2">
                    Projects
                  </h3>
                  <div className="space-y-1.5">
                    {results.projects.map((p) => (
                      <Link
                        key={p.id}
                        href={`/work/${p.slug}`}
                        onClick={onClose}
                        className="flex items-center justify-between px-3 py-2 border hairline-border hover:border-[var(--accent)] transition-colors"
                      >
                        <span className="text-sm font-medium">{p.title}</span>
                        <span className="text-[11px] text-[var(--muted)]">
                          {p.category}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.events.length > 0 && (
                <div>
                  <h3 className="text-[11px] font-mono-label text-[var(--muted)] mb-2">
                    Events & Community
                  </h3>
                  <div className="space-y-1.5">
                    {results.events.map((ev) => (
                      <Link
                        key={ev.id}
                        href={`/events/${ev.slug}`}
                        onClick={onClose}
                        className="flex items-center justify-between px-3 py-2 border hairline-border hover:border-[var(--accent)] transition-colors"
                      >
                        <span className="text-sm font-medium">{ev.title}</span>
                        <span className="text-[11px] text-[var(--muted)]">
                          {ev.display_date}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.articles.length > 0 && (
                <div>
                  <h3 className="text-[11px] font-mono-label text-[var(--muted)] mb-2">
                    Articles
                  </h3>
                  <div className="space-y-1.5">
                    {results.articles.map((a) => (
                      <Link
                        key={a.id}
                        href={`/blog/${a.slug}`}
                        onClick={onClose}
                        className="flex items-center justify-between px-3 py-2 border hairline-border hover:border-[var(--accent)] transition-colors"
                      >
                        <span className="text-sm font-medium">{a.title}</span>
                        <span className="text-[11px] text-[var(--muted)]">
                          {a.category}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.achievements.length > 0 && (
                <div>
                  <h3 className="text-[11px] font-mono-label text-[var(--muted)] mb-2">
                    Achievements
                  </h3>
                  <div className="space-y-1.5">
                    {results.achievements.map((a) => (
                      <Link
                        key={a.id}
                        href="/timeline"
                        onClick={onClose}
                        className="flex items-center justify-between px-3 py-2 border hairline-border hover:border-[var(--accent)] transition-colors"
                      >
                        <span className="text-sm font-medium">{a.title}</span>
                        <span className="text-[11px] text-[var(--muted)]">
                          {a.display_date}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.projects.length === 0 &&
                results.events.length === 0 &&
                results.articles.length === 0 &&
                results.achievements.length === 0 &&
                results.certifications.length === 0 && (
                  <p className="text-sm text-[var(--muted)]">
                    No matching records found for &ldquo;{query}&rdquo;.
                  </p>
                )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
