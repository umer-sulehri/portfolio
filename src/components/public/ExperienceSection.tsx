import React from "react";
import { RevealBlock, SectionHeader } from "./EditorialMotion";
import type { Experience, SectionSetting } from "@/types/cms";

export function ExperienceSection({
  experiences,
  section,
  limit,
}: {
  experiences: Experience[];
  section?: SectionSetting;
  limit?: number;
}) {
  const list =
    typeof limit === "number" ? experiences.slice(0, limit) : experiences;

  return (
    <section
      id="experience"
      className="border-b hairline-border py-20 md:py-28 bg-[var(--bg)]"
    >
      <div className="editorial-container">
        <RevealBlock>
          <SectionHeader
            eyebrow={section?.subtitle || "04 / EXPERIENCE"}
            title={section?.title || "Professional Experience"}
            description={section?.description}
            ctaLabel={section?.cta_label}
            ctaUrl={section?.cta_url}
          />
        </RevealBlock>

        <div className="space-y-6">
          {list.map((exp, idx) => (
            <RevealBlock key={exp.id} delay={Math.min(idx * 0.05, 0.25)}>
              <article
                className="border hairline-border bg-[var(--surface)]/60 p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8"
                style={{ borderRadius: "var(--radius-base)" }}
              >
                <div className="lg:col-span-4 space-y-3">
                  <div className="flex items-center gap-3">
                    {exp.organization_logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={exp.organization_logo_url}
                        alt={exp.organization}
                        className="h-9 w-9 object-contain border hairline-border p-1 bg-[var(--bg)]"
                      />
                    ) : null}
                    <div>
                      <p className="font-mono-label text-[11px] text-[var(--accent)]">
                        {exp.employment_type}
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl text-[var(--ink)]">
                        {exp.organization}
                      </h3>
                    </div>
                  </div>
                  <p className="text-base font-medium text-[var(--ink)]/90">
                    {exp.position}
                  </p>
                  <p className="font-mono-label text-[11px] text-[var(--muted)]">
                    {exp.start_date} — {exp.is_current ? "Present" : exp.end_date || "Completed"}
                    {exp.location ? ` · ${exp.location}` : ""}
                  </p>
                  {exp.organization_url ? (
                    <a
                      href={exp.organization_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-mono-label text-[var(--muted)] hover:text-[var(--ink)]"
                    >
                      <span>Visit Organization</span>
                      <span>↗</span>
                    </a>
                  ) : null}
                </div>

                <div className="lg:col-span-8 space-y-5">
                  <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
                    {exp.description}
                  </p>

                  {exp.responsibilities.length > 0 ? (
                    <div>
                      <h4 className="font-mono-label text-[10px] text-[var(--muted)] mb-2.5">
                        Key Responsibilities
                      </h4>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {exp.responsibilities.map((r, i) => (
                          <li
                            key={i}
                            className="text-sm text-[var(--ink)]/85 flex items-start gap-2"
                          >
                            <span className="text-[var(--accent)] mt-0.5">—</span>
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {exp.skills.length > 0 ? (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {exp.skills.map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-1 text-[11px] font-mono-label border hairline-border text-[var(--muted)]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </article>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
