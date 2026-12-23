import type { Metadata } from "next";
import { PublicPageShell } from "@/components/public/PublicPageShell";
import { BlogSection } from "@/components/public/BlogSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Writing & Articles",
  description:
    "Technical tutorials, engineering insights, project management perspectives, and community reflections.",
};

export default async function BlogPage() {
  return (
    <PublicPageShell>
      {({ bundle }) => (
        <main id="main-content">
          <BlogSection
            posts={bundle.blogPosts}
            section={bundle.sections.find((s) => s.section_key === "blog")}
          />
        </main>
      )}
    </PublicPageShell>
  );
}
