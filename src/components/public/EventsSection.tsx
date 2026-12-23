"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, MapPin, ArrowUpRight } from "lucide-react";
import { RevealBlock, SectionHeader } from "./EditorialMotion";
import type { EventItem, SectionSetting, SpeakingEngagement } from "@/types/cms";
import { PARTICIPATION_LABELS } from "@/lib/site/participation";

export function EventsSection({
  events,
  speaking = [],
  section,
  showFilter = true,
  limit,
}: {
  events: EventItem[];
  speaking?: SpeakingEngagement[];
  section?: SectionSetting;
  showFilter?: boolean;
  limit?: number;
}) {
  const [selectedType, setSelectedType] = useState<string>("all");

  const types = useMemo(() => {
    const unique = Array.from(new Set(events.map((e) => e.participation_type)));
    return ["all", ...unique];
  }, [events]);

  const filtered = useMemo(() => {
    const list =
      selectedType === "all"
        ? events
        : events.filter((e) => e.participation_type === selectedType);
    return typeof limit === "number" ? list.slice(0, limit) : list;
  }, [events, selectedType, limit]);

  return (
    <section
      id="events"
      className="border-b hairline-border py-20 md:py-28 bg-[var(--surface)]/45"
    >
      <div className="editorial-container">
        <RevealBlock>
          <SectionHeader
            eyebrow={section?.subtitle || "07 / COMMUNITY & OPERATIONS"}
            title={section?.title || "Speaking, Events & Community"}
            description={section?.description}
            ctaLabel={section?.cta_label}
            ctaUrl={section?.cta_url}
          />
        </RevealBlock>

        {showFilter && types.length > 2 ? (
          <div className="flex flex-wrap gap-2 mb-10">
            {types.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedType(t)}
                className={`px-3.5 py-2 text-[11px] font-mono-label border transition-colors ${
                  selectedType === t
                    ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                    : "hairline-border text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
                style={{ borderRadius: "var(--radius-base)" }}
              >
                {t === "all" ? "All Activities" : PARTICIPATION_LABELS[t] || t}
              </button>
            ))}
          </div>
        ) : null}

        <div className="divide-y hairline-border border-t border-b">
          {filtered.map((evt, idx) => (
            <RevealBlock key={evt.id} delay={Math.min(idx * 0.05, 0.2)}>
              <article className="py-8 md:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start group">
                <div className="lg:col-span-4 space-y-2">
                  <span className="inline-block px-2.5 py-1 text-[10px] font-mono-label border border-[var(--accent)] text-[var(--accent)]">
                    {PARTICIPATION_LABELS[evt.participation_type] ||
                      evt.participation_type}
                  </span>
                  <div className="flex items-center gap-2 text-xs font-mono-label text-[var(--muted)] pt-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{evt.display_date || evt.event_date}</span>
                  </div>
                  {evt.location || evt.venue ? (
                    <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {[evt.venue, evt.location].filter(Boolean).join(" · ")}
                      </span>
                    </div>
                  ) : null}
                  <p className="text-xs font-mono-label text-[var(--ink)]/70">
                    {evt.organizer}
                  </p>
                </div>

                <div className="lg:col-span-8 space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <Link href={`/events/${evt.slug}`}>
                      <h3 className="font-display text-3xl sm:text-4xl text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                        {evt.title}
                      </h3>
                    </Link>
                    {evt.theme ? (
                      <span className="font-mono-label text-[11px] text-[var(--muted)]">
                        Theme: {evt.theme}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-sm font-medium text-[var(--ink)]/90">
                    Role: {evt.role}
                  </p>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">
                    {evt.description}
                  </p>

                  {evt.role_responsibilities.length > 0 ? (
                    <ul className="flex flex-wrap gap-2 pt-1">
                      {evt.role_responsibilities.map((r, i) => (
                        <li
                          key={i}
                          className="text-xs border hairline-border px-3 py-1 text-[var(--ink)]/80"
                        >
                          {r}
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <div className="pt-2 flex flex-wrap items-center gap-5">
                    <Link
                      href={`/events/${evt.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-mono-label text-[var(--ink)] hover:text-[var(--accent)]"
                    >
                      <span>View Event Record</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                    {evt.event_url ? (
                      <a
                        href={evt.event_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-mono-label text-[var(--muted)] hover:text-[var(--ink)]"
                      >
                        Event Site ↗
                      </a>
                    ) : null}
                    {evt.linkedin_post_url ? (
                      <a
                        href={evt.linkedin_post_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-mono-label text-[var(--muted)] hover:text-[var(--ink)]"
                      >
                        LinkedIn Post ↗
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            </RevealBlock>
          ))}
        </div>

        {speaking.length > 0 ? (
          <div className="mt-14 space-y-5">
            <h3 className="font-mono-label text-xs text-[var(--muted)]">
              Speaking & Workshop Sessions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {speaking.map((sp) => (
                <div
                  key={sp.id}
                  className="border hairline-border bg-[var(--bg)] p-6 space-y-3"
                  style={{ borderRadius: "var(--radius-base)" }}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono-label text-[var(--accent)]">
                    <span>{sp.engagement_type}</span>
                    <span className="text-[var(--muted)]">
                      {sp.display_date || sp.event_date}
                    </span>
                  </div>
                  <h4 className="font-display text-2xl text-[var(--ink)]">
                    {sp.title}
                  </h4>
                  <p className="text-xs text-[var(--muted)]">
                    {sp.event_name} {sp.location ? `· ${sp.location}` : ""}
                  </p>
                  <p className="text-sm text-[var(--muted)]">{sp.description}</p>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
