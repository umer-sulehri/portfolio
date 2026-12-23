"use client";

import React from "react";
import { motion } from "framer-motion";
import { usePortfolioMotion } from "@/components/providers/MotionProvider";

export function RevealBlock({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const { motionEnabled, animationSpeed } = usePortfolioMotion();

  if (!motionEnabled || animationSpeed === "none") {
    return <div className={className}>{children}</div>;
  }

  const duration = animationSpeed === "fluid" ? 0.85 : 0.55;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  ctaLabel,
  ctaUrl,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}) {
  return (
    <div className="book-section-heading mb-12 md:mb-16 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl space-y-3">
        {eyebrow ? (
          <p className="font-mono-label text-[11px] text-[var(--muted)]">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="font-display text-4xl sm:text-5xl md:text-6xl leading-[1.02] tracking-tight text-[var(--ink)]">
          {title}
        </h2>
        {description ? (
          <p className="text-sm sm:text-base text-[var(--muted)] max-w-2xl leading-relaxed">
            {description}
          </p>
        ) : null}
      </div>
      {ctaLabel && ctaUrl ? (
        <a
          href={ctaUrl}
          className="inline-flex items-center gap-2 text-xs font-mono-label text-[var(--ink)] hover:text-[var(--accent)] transition-colors border hairline-border px-4 py-2.5 self-start md:self-auto"
          style={{ borderRadius: "var(--radius-base)" }}
        >
          <span>{ctaLabel}</span>
          <span aria-hidden="true">↗</span>
        </a>
      ) : null}
    </div>
  );
}
