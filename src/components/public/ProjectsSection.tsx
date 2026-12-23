"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { RevealBlock, SectionHeader } from "./EditorialMotion";
import type { Project, SectionSetting } from "@/types/cms";

export function ProjectsSection({
  projects,
  section,
  showFilter = false,
  limit,
}: {
  projects: Project[];
  section?: SectionSetting;
  showFilter?: boolean;
  limit?: number;
}) {
  const [selectedCat, setSelectedCat] = useState<string>("All");

  const categories = useMemo(() => {
    const cats = Array.from(
      new Set(projects.map((p) => p.category).filter(Boolean))
    );
    return ["All", ...cats];
  }, [projects]);

  const filtered = useMemo(() => {
    const list =
      selectedCat === "All"
        ? projects
        : projects.filter((p) => p.category === selectedCat);
    return typeof limit === "number" ? list.slice(0, limit) : list;
  }, [projects, selectedCat, limit]);

  return (
    <section
      id="work"
      className="border-b hairline-border py-20 md:py-28 bg-[var(--surface)]/45"
    >
      <div className="editorial-container">
        <RevealBlock>
          <SectionHeader
            eyebrow={section?.subtitle || "03 / SELECTED WORK"}
            title={section?.title || "Selected Work & Products"}
            description={section?.description}
            ctaLabel={section?.cta_label}
            ctaUrl={section?.cta_url}
          />
        </RevealBlock>

        {showFilter && categories.length > 1 ? (
          <div className="flex flex-wrap gap-2 mb-10">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`px-4 py-2 text-xs font-mono-label border transition-colors ${
                  selectedCat === cat
                    ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                    : "hairline-border text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
                style={{ borderRadius: "var(--radius-base)" }}
              >
                {cat}
              </button>
            ))}
          </div>
        ) : null}

        {filtered.length === 0 ? (
          <p className="text-sm text-[var(--muted)] py-8">
            No published projects match this filter yet.
          </p>
        ) : (
          <div className="premium-project-grid">
            {filtered.map((project, idx) => (
              <RevealBlock key={project.id} delay={Math.min(idx * 0.05, 0.25)}>
                <article className="premium-project-card group">
                  <div className="aspect-[16/10] border hairline-border bg-[var(--bg)] overflow-hidden rounded-lg">
                    {project.cover_image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={project.cover_image_url}
                        alt={project.title}
                        className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      />
                    ) : (
                      <div className="project-fallback" aria-hidden="true">
                        <span>{project.category}</span>
                        <strong>{project.title}</strong>
                        <i />
                      </div>
                    )}

                    <div className="p-6 flex flex-col justify-between h-full">
                      <div className="flex items-center justify-between text-[11px] font-mono-label text-[var(--muted)] mb-4">
                        <span>0{idx + 1}</span>
                        <span>{project.category}</span>
                      </div>
                      <div className="font-display text-4xl sm:text-5xl text-[var(--ink)]/90 group-hover:text-[var(--accent)] transition-colors mb-4">
                        {project.title}
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono-label text-[var(--muted)] mb-4">
                        <span>{project.role || "Case Study"}</span>
                        <span>{project.duration || "Production"}</span>
                      </div>
                      <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed mb-4">
                        {project.short_description}
                      </p>

                      {project.technologies.length > 0 ? (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {project.technologies.slice(0, 7).map((tech) => (
                            <span
                              key={tech}
                              className="px-2.5 py-1 text-[11px] font-mono-label border hairline-border text-[var(--muted)]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-4">
                        <Link
                          href={`/work/${project.slug}`}
                          className="inline-flex items-center gap-2 text-xs font-mono-label text-[var(--ink)] border hairline-border px-4 py-2.5 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors rounded-lg"
                        >
                          <span>Explore Case Study</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                        {project.github_url ? (
                          <a
                            href={project.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-mono-label text-[var(--muted)] hover:text-[var(--ink)]"
                          >
                            Source Code ↗
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </article>
              </RevealBlock>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
