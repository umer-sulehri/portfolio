import type { Metadata } from "next";
import { pageMeta } from "@/lib/site/seo";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { Urdu } from "@/components/site/Urdu";
import { getSiteContent } from "@/lib/site/site-content";
import { WorkIndex } from "@/components/site/WorkIndex";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { bundle } = await loadPublicContext();
  return pageMeta(bundle, "/work", {
    title: "Projects",
    description: "Projects and product case studies.",
  });
}

export default async function WorkPage() {
  return (
    <PublicPageShell>
      {({ bundle, previewMode }) => {
        const projects = bundle.projects
          .filter((p) => p.status === "published" || previewMode)
          .sort((a, b) => a.sort_order - b.sort_order);
        const head = getSiteContent(bundle.profile).pages.work;
        return (
          <main id="main-content">
            <header className="ss-page-head">
              <div className="ss-wrap">
                <Urdu className="ss-page-urdu">{head.urdu}</Urdu>
                <h1 className="ss-display">{head.title}</h1>
                {head.note ? <p className="ss-lead">{head.note}</p> : null}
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
