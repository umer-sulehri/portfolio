import React from "react";
import { RevealBlock, SectionHeader } from "./EditorialMotion";
import type { SectionSetting, Testimonial } from "@/types/cms";

export function TestimonialsSection({
  testimonials,
  section,
}: {
  testimonials: Testimonial[];
  section?: SectionSetting;
}) {
  if (testimonials.length === 0) return null;

  return (
    <section
      id="testimonials"
      className="border-b hairline-border py-20 md:py-28 bg-[var(--bg)]"
    >
      <div className="editorial-container">
        <RevealBlock>
          <SectionHeader
            eyebrow={section?.subtitle || "12 / ENDORSEMENTS"}
            title={section?.title || "Collaborator Notes"}
            description={section?.description}
          />
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {testimonials.map((t) => (
            <RevealBlock key={t.id}>
              <blockquote
                className="h-full border hairline-border bg-[var(--surface)]/50 p-7 flex flex-col justify-between gap-6"
                style={{ borderRadius: "var(--radius-base)" }}
              >
                <p className="font-display text-2xl leading-snug text-[var(--ink)]">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <footer className="border-t hairline-border pt-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-[var(--ink)]">
                      {t.author_name}
                    </div>
                    <div className="text-xs text-[var(--muted)]">
                      {[t.author_role, t.author_organization]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>
                  </div>
                  {t.relationship ? (
                    <span className="font-mono-label text-[10px] text-[var(--accent)]">
                      {t.relationship}
                    </span>
                  ) : null}
                </footer>
              </blockquote>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
