import type { Metadata } from "next";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { Urdu } from "@/components/site/Urdu";
import { WorkIndex } from "@/components/site/WorkIndex";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { bundle } = await loadPublicContext();
  const seo = bundle.seoPages.find((s) => s.route_path === "/work");
  return {
    title: seo?.page_title ? { absolute: seo.page_title } : "Work",
    description: seo?.meta_description || "Projects and product case studies.",
    alternates: { canonical: "/work" },
  };
}

export default async function WorkPage() {
  return (
    <PublicPageShell>
      {({ bundle, previewMode }) => {
        const projects = bundle.projects
          .filter((p) => p.status === "published" || previewMode)
          .sort((a, b) => a.sort_order - b.sort_order);
        return (
          <main id="main-content">
            <header className="ss-page-head">
              <div className="ss-wrap">
                <Urdu className="ss-page-urdu">کام</Urdu>
                <h1 className="ss-display">Products I&apos;ve built and shipped</h1>
                <p className="ss-lead">
                  Each entry says what the product does, what my part was, and the stack. Open one for the full case study.
                </p>
              </div>
            </header>
            <section className="ss-wrap" style={{ paddingBottom: "var(--ss-section)" }} aria-label="Projects">
              <WorkIndex projects={projects} />
            </section>
          </main>
        );
      }}
    </PublicPageShell>
  );
}
