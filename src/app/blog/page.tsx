import type { Metadata } from "next";
import { pageSection } from "@/lib/site/site-content";
import { pageMeta } from "@/lib/site/seo";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { BlogSection } from "@/components/public/BlogSection";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { bundle } = await loadPublicContext();
  return pageMeta(bundle, "/blog", {
    title: "Articles",
    description: "Notes on engineering and project management.",
    // Nothing to show yet: keep the empty page out of search.
    noIndex: bundle.blogPosts.length === 0,
  });
}

export default async function BlogPage() {
  return (
    <PublicPageShell>
      {({ bundle }) => (
        <main id="main-content">
          <BlogSection
            posts={bundle.blogPosts}
            section={pageSection(bundle, "blog")}
          />
        </main>
      )}
    </PublicPageShell>
  );
}
