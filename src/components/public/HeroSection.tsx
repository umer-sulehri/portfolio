"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Download, MapPin } from "lucide-react";
import { usePortfolioMotion } from "@/components/providers/MotionProvider";
import type {
  Profile,
  ResumeItem,
  SectionSetting,
  SocialLink,
  ThemeSettings,
} from "@/types/cms";

export function HeroSection({
  profile,
  section,
  socials,
  resumes,
  theme,
}: {
  profile: Profile;
  section?: SectionSetting;
  socials: SocialLink[];
  resumes: ResumeItem[];
  theme: ThemeSettings;
}) {
  const { motionEnabled } = usePortfolioMotion();
  const hs = profile.hero_settings || {
    layout: "editorial-split",
    alignment: "left",
    imagePosition: "right",
    backgroundStyle: "editorial-lines",
    headlineSize: "display",
    showProfileImage: true,
    showAvailability: true,
    showLocation: true,
    showPillars: true,
    showPrimaryCta: true,
    showSecondaryCta: true,
    showResumeCta: true,
    showSocials: true,
    primaryCtaLabel: "Explore selected work",
    primaryCtaUrl: "/work",
    secondaryCtaLabel: "Start a conversation",
    secondaryCtaUrl: "/contact",
  };

  const pillars = profile.positioning_pillars || [];
  const [activePillarIdx, setActivePillarIdx] = useState(0);
  const activePillar = pillars[activePillarIdx] || pillars[0];

  const heroSocials = socials.filter((s) => s.is_enabled && s.show_in_hero);
  const activeResume =
    resumes.find((r) => r.is_active && r.download_enabled) ||
    resumes.find((r) => r.download_enabled);

  const bgClass =
    hs.backgroundStyle === "obsidian-grid"
      ? "editorial-grid-bg"
      : hs.backgroundStyle === "editorial-lines"
      ? "editorial-lines-bg"
      : hs.backgroundStyle === "subtle-radial"
      ? "bg-[radial-gradient(ellipse_at_top_right,rgba(49,94,170,0.14),transparent_55%)]"
      : "";

  const headlineClass =
    hs.headlineSize === "standard"
      ? "text-4xl sm:text-5xl md:text-6xl"
      : hs.headlineSize === "large"
      ? "text-5xl sm:text-6xl md:text-7xl"
      : "text-5xl sm:text-7xl lg:text-[84px]";

  const isCentered = hs.layout === "centered-monolith" || hs.alignment === "center";
  const showImageRight =
    hs.showProfileImage &&
    hs.imagePosition !== "hidden" &&
    hs.layout !== "centered-monolith";

  const buttonClass =
    theme.button_style === "solid-accent"
      ? "bg-[var(--accent)] text-white border border-[var(--accent)] hover:opacity-90"
      : theme.button_style === "minimal-underline"
      ? "border-b border-[var(--ink)] px-0 py-2 hover:text-[var(--accent)]"
      : "border hairline-border bg-[var(--ink)] text-[var(--bg)] hover:bg-transparent hover:text-[var(--ink)]";

  return (
    <section className="cinematic-hero relative overflow-hidden">
      <div className="hero-atmosphere" aria-hidden="true" />
      <div className="editorial-container cinematic-hero-inner pt-14 pb-16 md:pt-24 md:pb-24 space-y-16">
        {/* Top Metadata Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b hairline-border pb-5">
          <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono-label text-[var(--muted)]">
            <span>{section?.subtitle || "01 / PRESENCE"}</span>
            {profile.subheadline ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--ink)]/80">{profile.subheadline}</span>
              </>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {hs.showLocation && profile.location ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-label text-[var(--muted)]">
                <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" />
                {profile.location}
              </span>
            ) : null}
            {hs.showAvailability &&
            profile.availability_status !== "hidden" &&
            profile.availability_text ? (
              <span className="inline-flex items-center gap-2 border hairline-border px-3 py-1 text-[11px] font-mono-label text-[var(--ink)]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    profile.availability_status === "available"
                      ? "bg-emerald-400"
                      : profile.availability_status === "selective"
                      ? "bg-amber-400"
                      : "bg-neutral-500"
                  }`}
                />
                {profile.availability_text}
              </span>
            ) : null}
          </div>
        </div>

        {/* Main Hero Grid */}
        <div
          className={`grid grid-cols-1 ${
            showImageRight ? "lg:grid-cols-12" : ""
          } gap-10 lg:gap-14 items-end`}
        >
          <div
            className={`${
              showImageRight
                ? hs.imagePosition === "left"
                  ? "lg:col-span-7 lg:order-2"
                  : "lg:col-span-7"
                : "max-w-4xl"
            } ${isCentered ? "mx-auto text-center" : ""} space-y-8`}
          >
            <motion.div
              initial={motionEnabled ? { opacity: 0, y: 18 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-5"
            >
              <p className="font-mono-label text-xs text-[var(--accent)]">
                {profile.full_name}
              </p>
              <h1
                className={`font-display ${headlineClass} leading-[0.98] tracking-tight text-[var(--ink)]`}
              >
                {profile.headline}
              </h1>
              <p
                className={`text-base sm:text-lg text-[var(--muted)] leading-relaxed max-w-2xl ${
                  isCentered ? "mx-auto" : ""
                }`}
              >
                {profile.short_bio}
              </p>
            </motion.div>

            {/* CTAs & Socials */}
            <div
              className={`flex flex-wrap items-center gap-4 pt-2 ${
                isCentered ? "justify-center" : ""
              }`}
            >
              {hs.showPrimaryCta && hs.primaryCtaLabel ? (
                <Link
                  href={hs.primaryCtaUrl || "/work"}
                  className={`inline-flex items-center gap-2.5 px-6 py-3.5 text-xs font-mono-label transition-all ${buttonClass}`}
                  style={{ borderRadius: "var(--radius-base)" }}
                >
                  <span>{hs.primaryCtaLabel}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              ) : null}

              {hs.showSecondaryCta && hs.secondaryCtaLabel ? (
                <Link
                  href={hs.secondaryCtaUrl || "/contact"}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-xs font-mono-label border hairline-border text-[var(--ink)] hover:border-[var(--accent)] transition-colors"
                  style={{ borderRadius: "var(--radius-base)" }}
                >
                  <span>{hs.secondaryCtaLabel}</span>
                </Link>
              ) : null}

              {hs.showResumeCta && activeResume ? (
                <a
                  href={`/api/public/resume/${activeResume.id}`}
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-xs font-mono-label border hairline-border text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--ink)]/40 transition-colors"
                  style={{ borderRadius: "var(--radius-base)" }}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{activeResume.title}</span>
                </a>
              ) : null}
            </div>

            <div className="hero-stats" aria-label="Professional highlights">
              <div><strong>3+</strong><span>Years in Technology</span></div>
              <div><strong>Multiple</strong><span>Products Built</span></div>
              <div><strong>Community</strong><span>Technology Leadership</span></div>
            </div>

            {hs.showSocials && heroSocials.length > 0 ? (
              <div
                className={`flex flex-wrap items-center gap-5 pt-2 ${
                  isCentered ? "justify-center" : ""
                }`}
              >
                {heroSocials.map((soc) => (
                  <a
                    key={soc.id}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono-label text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
                  >
                    <span>{soc.label}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          {showImageRight ? (
            <div
              className={`lg:col-span-5 hero-portrait-column ${
                hs.imagePosition === "left" ? "lg:order-1" : ""
              }`}
            >
              <div className="hero-float-card hero-float-card-top"><strong>Build</strong><span>Innovate · Grow</span></div>
              <div className="hero-float-card hero-float-card-bottom"><strong>Impact</strong><span>Ideas into solutions</span></div>
              <div
                className="relative aspect-[4/5] w-full max-w-md ml-auto border hairline-border bg-[var(--surface)] overflow-hidden group"
                style={{ borderRadius: "var(--radius-base)" }}
              >
                {profile.profile_image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.profile_image_url}
                    alt={profile.full_name}
                    className="h-full w-full object-cover grayscale contrast-110 group-hover:grayscale-0 transition-all duration-700"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src="/images/umer-portrait.png"
                    alt={profile.full_name}
                    className="h-full w-full object-cover grayscale-[18%] contrast-110"
                  />
                )}
              </div>
            </div>
          ) : null}
        </div>

        {/* Interactive Three-Pillar Identity Switcher */}
        {hs.showPillars && pillars.length > 0 && activePillar ? (
          <div className="border-t hairline-border pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-2">
              <p className="font-mono-label text-[11px] text-[var(--muted)] mb-4">
                THREE DISCIPLINES · ONE PERSPECTIVE
              </p>
              <div className="flex flex-col border hairline-border">
                {pillars.map((pillar, idx) => {
                  const isActive = idx === activePillarIdx;
                  return (
                    <button
                      key={pillar.key}
                      type="button"
                      onClick={() => setActivePillarIdx(idx)}
                      className={`text-left px-5 py-4 border-b last:border-b-0 hairline-border flex items-center justify-between transition-colors ${
                        isActive
                          ? "bg-[var(--surface)] text-[var(--ink)]"
                          : "text-[var(--muted)] hover:text-[var(--ink)]"
                      }`}
                    >
                      <div>
                        <span className="block font-mono-label text-[10px] text-[var(--accent)]">
                          {pillar.subtitle}
                        </span>
                        <span className="font-display text-2xl sm:text-3xl">
                          {pillar.title}
                        </span>
                      </div>
                      <span className="font-mono-label text-xs">
                        {isActive ? "0" + (idx + 1) : "→"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className="lg:col-span-8 border hairline-border bg-[var(--surface)] p-7 sm:p-10 space-y-6"
              style={{ borderRadius: "var(--radius-base)" }}
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b hairline-border pb-4">
                <span className="font-mono-label text-[11px] text-[var(--accent)]">
                  {activePillar.subtitle}
                </span>
                <span className="font-mono-label text-[11px] text-[var(--muted)]">
                  0{activePillarIdx + 1} / 0{pillars.length}
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl text-[var(--ink)]">
                {activePillar.title}
              </h2>
              <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
                {activePillar.description}
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {activePillar.highlights.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm text-[var(--ink)]/90 border hairline-border px-4 py-3 bg-[var(--bg)]/50"
                  >
                    <span className="text-[var(--accent)] font-mono-label text-[10px] mt-1">
                      0{i + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              {activePillar.ctaLabel && activePillar.ctaUrl ? (
                <div className="pt-2">
                  <Link
                    href={activePillar.ctaUrl}
                    className="inline-flex items-center gap-2 text-xs font-mono-label text-[var(--ink)] hover:text-[var(--accent)] transition-colors"
                  >
                    <span>{activePillar.ctaLabel}</span>
                    <span>↗</span>
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Editorial Motion Marquee */}
        <div className="hero-marquee" aria-label="Professional disciplines">
          <div className="hero-marquee-track">
            <span>ENGINEERING</span><i>◆</i><span>LEADERSHIP</span><i>◆</i><span>ENTREPRENEURSHIP</span><i>◆</i><span>TECHNOLOGY</span><i>◆</i>
            <span>ENGINEERING</span><i>◆</i><span>LEADERSHIP</span><i>◆</i><span>ENTREPRENEURSHIP</span><i>◆</i><span>TECHNOLOGY</span><i>◆</i>
          </div>
        </div>
      </div>
    </section>
  );
}
