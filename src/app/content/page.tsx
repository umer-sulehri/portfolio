import type { Metadata } from "next";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { MediaShowcaseSection } from "@/components/public/MediaShowcaseSection";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { bundle } = await loadPublicContext();
  const seo = bundle.seoPages.find((s) => s.route_path === "/content");
  return {
    title: seo?.page_title || "Media Gallery & Visual Archive",
    description: seo?.meta_description || "Photography, videos, and visual albums.",
  };
}

export default async function ContentPage() {
  return (
    <PublicPageShell>
      {({ bundle }) => (
        <main id="main-content">
          <MediaShowcaseSection
            media={bundle.media}
            albums={bundle.albums}
            section={bundle.sections.find((s) => s.section_key === "content")}
            showControls={true}
          />
        </main>
      )}
    </PublicPageShell>
  );
}
