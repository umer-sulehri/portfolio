import type { Metadata } from "next";
import { pageSection } from "@/lib/site/site-content";
import { pageMeta } from "@/lib/site/seo";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { MediaShowcaseSection } from "@/components/public/MediaShowcaseSection";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { bundle } = await loadPublicContext();
  return pageMeta(bundle, "/content", {
    title: "Photos and media",
    description: "Photos and videos from projects and events.",
    // Nothing to show yet: keep the empty page out of search.
    noIndex: bundle.media.length === 0,
  });
}

export default async function ContentPage() {
  return (
    <PublicPageShell>
      {({ bundle }) => (
        <main id="main-content">
          <MediaShowcaseSection
            media={bundle.media}
            albums={bundle.albums}
            section={pageSection(bundle, "media")}
            showControls={true}
          />
        </main>
      )}
    </PublicPageShell>
  );
}
