import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { getRecordByField } from "@/lib/db/repository";
import type { BlogPost } from "@/types/cms";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getRecordByField<BlogPost>("blog_posts", "slug", slug);
  const { previewMode } = await loadPublicContext();
  if (!post || (!previewMode && post.status !== "published")) return { title: "Article Not Found" };
  return {
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.seo_title || post.title,
      description: post.seo_description || post.excerpt,
      images: post.og_image_url
        ? [post.og_image_url]
        : post.cover_image_url
        ? [post.cover_image_url]
        : [],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { previewMode } = await loadPublicContext();
  const post = await getRecordByField<BlogPost>("blog_posts", "slug", slug);

  if (!post || (!previewMode && post.status !== "published")) {
    notFound();
  }

  return (
    <PublicPageShell>
      {() => (
        <main id="main-content" className="py-16 md:py-24">
          <article className="editorial-container max-w-4xl space-y-10">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-xs font-mono-label text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Articles</span>
            </Link>

            <header className="space-y-5 border-b hairline-border pb-10">
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono-label text-[var(--accent)]">
                <span>{post.category}</span>
                <span className="text-[var(--muted)]">
                  {post.reading_time_minutes} min read
                </span>
                {post.published_at ? (
                  <span className="text-[var(--muted)]">
                    {new Date(post.published_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                ) : null}
              </div>
              <h1 className="font-display text-4xl sm:text-6xl leading-[1.04] text-[var(--ink)]">
                {post.title}
              </h1>
              {post.excerpt ? (
                <p className="text-lg text-[var(--muted)] leading-relaxed">
                  {post.excerpt}
                </p>
              ) : null}
            </header>

            {post.cover_image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={post.cover_image_url}
                alt={post.title}
                className="w-full border hairline-border object-cover max-h-[520px]"
              />
            ) : null}

            <div className="space-y-5 text-base sm:text-lg leading-relaxed text-[var(--ink)]/90 whitespace-pre-line">
              {post.content}
            </div>

            {post.tags.length > 0 ? (
              <div className="pt-8 border-t hairline-border flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 text-xs font-mono-label border hairline-border text-[var(--muted)]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}
          </article>
        </main>
      )}
    </PublicPageShell>
  );
}
