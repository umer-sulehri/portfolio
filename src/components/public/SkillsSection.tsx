import React from "react";
import { RevealBlock, SectionHeader } from "./EditorialMotion";
import type { SectionSetting, Skill, SkillCategory } from "@/types/cms";

export function SkillsSection({
  categories,
  skills,
  section,
}: {
  categories: SkillCategory[];
  skills: Skill[];
  section?: SectionSetting;
}) {
  const enabledCategories = categories.filter((c) => c.is_enabled);

  return (
    <section
      id="skills"
      className="border-b hairline-border py-20 md:py-28 bg-[var(--bg)]"
    >
      <div className="editorial-container">
        <RevealBlock>
          <SectionHeader
            eyebrow={section?.subtitle || "06 / TECHNICAL EXPERTISE"}
            title={section?.title || "Capabilities & Stack"}
            description={section?.description}
          />
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enabledCategories.map((cat, idx) => {
            const catSkills = skills.filter(
              (s) => s.category_id === cat.id && s.is_enabled
            );
            if (catSkills.length === 0) return null;

            return (
              <RevealBlock key={cat.id} delay={Math.min(idx * 0.04, 0.2)}>
                <div
                  className="h-full border hairline-border bg-[var(--surface)]/50 p-6 sm:p-8 space-y-5"
                  style={{ borderRadius: "var(--radius-base)" }}
                >
                  <div className="space-y-2 border-b hairline-border pb-4">
                    <span className="font-mono-label text-[10px] text-[var(--accent)]">
                      0{idx + 1}
                    </span>
                    <h3 className="font-display text-2xl sm:text-3xl text-[var(--ink)]">
                      {cat.name}
                    </h3>
                    {cat.description ? (
                      <p className="text-xs text-[var(--muted)] leading-relaxed">
                        {cat.description}
                      </p>
                    ) : null}
                  </div>

                  <ul className="space-y-2.5">
                    {catSkills.map((sk) => (
                      <li
                        key={sk.id}
                        className="flex items-center justify-between gap-3 py-1 border-b border-white/[0.04] last:border-b-0"
                      >
                        <div>
                          <span className="text-sm text-[var(--ink)] font-medium">
                            {sk.name}
                          </span>
                          {sk.description ? (
                            <p className="text-xs text-[var(--muted)]">
                              {sk.description}
                            </p>
                          ) : null}
                        </div>
                        {sk.proficiency_label ? (
                          <span className="shrink-0 font-mono-label text-[10px] text-[var(--muted)] border hairline-border px-2 py-0.5">
                            {sk.proficiency_label}
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              </RevealBlock>
            );
          })}
        </div>
      </div>
    </section>
  );
}
