import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { RevealBlock, SectionHeader } from "./EditorialMotion";
import type { BlogPost, SectionSetting } from "@/types/cms";

export function BlogSection({
  posts,
  section,
  limit,
}: {
  posts: BlogPost[];
  section?: SectionSetting;
  limit?: number;
}) {
  const list = typeof limit === "number" ? posts.slice(0, limit) : posts;
  if (list.length === 0) return null;

  return (
    <section
      id="blog"
      className="border-b hairline-border py-20 md:py-28 bg-[var(--surface)]/45"
    >
      <div className="editorial-container">
        <RevealBlock>
          <SectionHeader
            eyebrow={section?.subtitle || "11 / ARTICLES"}
            title={section?.title || "Writing & Perspectives"}
            description={section?.description}
            ctaLabel={section?.cta_label}
            ctaUrl={section?.cta_url}
          />
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {list.map((post, idx) => (
            <RevealBlock key={post.id} delay={Math.min(idx * 0.05, 0.2)}>
              <article
                className="h-full border hairline-border bg-[var(--bg)] p-6 sm:p-7 flex flex-col justify-between gap-5 group"
                style={{ borderRadius: "var(--radius-base)" }}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-mono-label text-[var(--muted)]">
                    <span className="text-[var(--accent)]">{post.category}</span>
                    <span>{post.reading_time_minutes} min read</span>
                  </div>
                  <Link href={`/blog/${post.slug}`}>
                    <h3 className="font-display text-2xl sm:text-3xl text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                      {post.title}
                    </h3>
                  </Link>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>

                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-mono-label text-[var(--ink)] hover:text-[var(--accent)]"
                >
                  <span>Read Article</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </article>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
