import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { getAlbumWithMedia } from "@/lib/db/repository";
import { MediaShowcaseSection } from "@/components/public/MediaShowcaseSection";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { previewMode } = await loadPublicContext();
  const result = await getAlbumWithMedia(slug, previewMode);
  if (!result) return { title: "Album Not Found" };
  return {
    title: result.album.title,
    description: result.album.description,
    alternates: { canonical: `/content/albums/${slug}` },
    ...(result.items.length ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function AlbumDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { previewMode } = await loadPublicContext();
  const result = await getAlbumWithMedia(slug, previewMode);
  if (!result) notFound();

  return (
    <PublicPageShell>
      {() => (
        <main id="main-content">
          <div className="editorial-container pt-12">
            <Link
              href="/content"
              className="inline-flex items-center gap-2 text-xs font-mono-label text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Media Archive</span>
            </Link>
          </div>
          <MediaShowcaseSection
            media={result.items}
            albums={[]}
            section={{
              id: result.album.id,
              section_key: "album",
              title: result.album.title,
              subtitle: `${result.album.category} · ${result.album.event_date}`,
              description: result.album.description,
              is_enabled: true,
              show_in_nav: false,
              sort_order: 1,
              layout_variant: "masonry",
              background_style: "default",
              typography_scale: "editorial",
              spacing_variant: "generous",
              display_limit: 50,
              cta_label: "",
              cta_url: "",
              responsive_config: {},
              updated_at: result.album.updated_at,
            }}
            showControls={true}
          />
        </main>
      )}
    </PublicPageShell>
  );
}
