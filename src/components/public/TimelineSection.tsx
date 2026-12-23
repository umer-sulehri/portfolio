"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { RevealBlock, SectionHeader } from "./EditorialMotion";
import type { Project, SectionSetting, TimelineEvent } from "@/types/cms";

const ENTRY_TYPE_LABELS: Record<string, string> = {
  all: "All",
  education: "Education",
  career: "Career",
  product_launch: "Venture & Product",
  promotion: "Leadership",
  community: "Community",
  event: "Event",
  certification: "Certification",
  award: "Recognition",
  milestone: "Milestone",
};

export function TimelineSection({
  events,
  projects = [],
  section,
  showFilter = true,
  limit,
}: {
  events: TimelineEvent[];
  projects?: Project[];
  section?: SectionSetting;
  showFilter?: boolean;
  limit?: number;
}) {
  const [filter, setFilter] = useState<string>("all");
  const projectMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects]
  );

  const availableTypes = useMemo(() => {
    const types = Array.from(new Set(events.map((e) => e.entry_type)));
    return ["all", ...types];
  }, [events]);

  const filtered = useMemo(() => {
    const list =
      filter === "all" ? events : events.filter((e) => e.entry_type === filter);
    return typeof limit === "number" ? list.slice(0, limit) : list;
  }, [events, filter, limit]);

  return (
    <section
      id="timeline"
      className="border-b hairline-border py-20 md:py-28 bg-[var(--surface)]/45"
    >
      <div className="editorial-container">
        <RevealBlock>
          <SectionHeader
            eyebrow={section?.subtitle || "05 / CAREER TIMELINE"}
            title={section?.title || "Journey & Milestones"}
            description={section?.description}
            ctaLabel={section?.cta_label}
            ctaUrl={section?.cta_url}
          />
        </RevealBlock>

        {showFilter && availableTypes.length > 2 ? (
          <div className="flex flex-wrap gap-2 mb-12">
            {availableTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFilter(type)}
                className={`px-3.5 py-2 text-[11px] font-mono-label border transition-colors ${
                  filter === type
                    ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                    : "hairline-border text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
                style={{ borderRadius: "var(--radius-base)" }}
              >
                {ENTRY_TYPE_LABELS[type] || type}
              </button>
            ))}
          </div>
        ) : null}

        <div className="relative pl-6 sm:pl-10 border-l hairline-border space-y-10">
          {filtered.map((item, idx) => {
            const linkedProject = item.related_project_id
              ? projectMap.get(item.related_project_id)
              : undefined;
            return (
              <RevealBlock key={item.id} delay={Math.min(idx * 0.04, 0.2)}>
                <div className="relative">
                  <span className="absolute -left-[29px] sm:-left-[45px] top-2 h-2.5 w-2.5 rounded-full bg-[var(--accent)] ring-4 ring-[var(--bg)]" />
                  <div
                    className="border hairline-border bg-[var(--bg)] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6"
                    style={{ borderRadius: "var(--radius-base)" }}
                  >
                    <div className="lg:col-span-4 space-y-2">
                      <span className="inline-block font-mono-label text-[11px] text-[var(--accent)]">
                        {item.display_date || item.event_date}
                      </span>
                      <div className="font-mono-label text-[10px] text-[var(--muted)]">
                        {ENTRY_TYPE_LABELS[item.entry_type] || item.entry_type}
                        {item.organization ? ` · ${item.organization}` : ""}
                      </div>
                      {item.location ? (
                        <p className="text-xs text-[var(--muted)]">{item.location}</p>
                      ) : null}
                    </div>

                    <div className="lg:col-span-8 space-y-3">
                      <h3 className="font-display text-2xl sm:text-3xl text-[var(--ink)]">
                        {item.title}
                      </h3>
                      {item.subtitle ? (
                        <p className="text-sm font-medium text-[var(--ink)]/80">
                          {item.subtitle}
                        </p>
                      ) : null}
                      <p className="text-sm text-[var(--muted)] leading-relaxed">
                        {item.description}
                      </p>

                      {item.highlights.length > 0 ? (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {item.highlights.map((h, i) => (
                            <span
                              key={i}
                              className="px-2.5 py-1 text-[11px] font-mono-label border hairline-border text-[var(--ink)]/80"
                            >
                              {h}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      {linkedProject ? (
                        <div className="pt-2">
                          <Link
                            href={`/work/${linkedProject.slug}`}
                            className="inline-flex items-center gap-1.5 text-xs font-mono-label text-[var(--accent)] hover:underline"
                          >
                            <span>Related Project: {linkedProject.title}</span>
                            <span>↗</span>
                          </Link>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </RevealBlock>
            );
          })}
        </div>
      </div>
    </section>
  );
}
