import React from "react";
import Link from "next/link";
import { RevealBlock, SectionHeader } from "./EditorialMotion";
import type { Profile, SectionSetting } from "@/types/cms";

export function AboutSection({
  profile,
  section,
}: {
  profile: Profile;
  section?: SectionSetting;
}) {
  const blocks = (profile.about_blocks || []).filter((b) => b.isEnabled);

  return (
    <section
      id="about"
      className="border-b hairline-border py-20 md:py-28 bg-[var(--bg)]"
    >
      <div className="editorial-container">
        <RevealBlock>
          <SectionHeader
            eyebrow={section?.subtitle || "02 / PERSPECTIVE"}
            title={section?.title || "The Person Behind The Work"}
            description={section?.description}
            ctaLabel={section?.cta_label || "Read full story"}
            ctaUrl={section?.cta_url || "/about"}
          />
        </RevealBlock>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <RevealBlock className="lg:col-span-6 space-y-6">
            <p className="font-display text-3xl sm:text-4xl leading-[1.15] text-[var(--ink)]">
              {profile.about_intro}
            </p>
            <div className="space-y-4 text-sm sm:text-base text-[var(--muted)] leading-relaxed whitespace-pre-line">
              {profile.about_story}
            </div>
            {profile.about_philosophy ? (
              <blockquote className="border-l-2 border-[var(--accent)] pl-5 py-1 text-sm sm:text-base text-[var(--ink)]/90 italic">
                &ldquo;{profile.about_philosophy}&rdquo;
              </blockquote>
            ) : null}
          </RevealBlock>

          <RevealBlock delay={0.1} className="lg:col-span-6 space-y-4">
            {blocks.slice(0, section?.display_limit || 4).map((block, idx) => (
              <div
                key={block.id}
                className="border hairline-border bg-[var(--surface)] p-6 sm:p-8 space-y-3"
                style={{ borderRadius: "var(--radius-base)" }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-label text-[11px] text-[var(--accent)]">
                    {block.subtitle || `0${idx + 1}`}
                  </span>
                  <span className="font-mono-label text-[10px] text-[var(--muted)]">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl text-[var(--ink)]">
                  {block.title}
                </h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  {block.content}
                </p>
                {block.linkLabel && block.linkUrl ? (
                  <Link
                    href={block.linkUrl}
                    className="inline-flex items-center gap-1.5 text-xs font-mono-label text-[var(--ink)] hover:text-[var(--accent)]"
                  >
                    <span>{block.linkLabel}</span>
                    <span>↗</span>
                  </Link>
                ) : null}
              </div>
            ))}
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
