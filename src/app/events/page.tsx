import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Gallery } from "@/components/site/Gallery";
import { SectionHead } from "@/components/site/SectionHead";
import { communityGallery } from "@/content/gallery";
import { Urdu } from "@/components/site/Urdu";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { bundle } = await loadPublicContext();
  const seo = bundle.seoPages.find((s) => s.route_path === "/events");
  return {
    title: seo?.page_title ? { absolute: seo.page_title } : "Community",
    description: seo?.meta_description || "Community and event involvement.",
    alternates: { canonical: "/events" },
  };
}

export default async function EventsPage() {
  return (
    <PublicPageShell>
      {({ bundle, previewMode }) => {
        const events = bundle.events
          .filter((e) => e.status === "published" || previewMode)
          .sort((a, b) => a.sort_order - b.sort_order);
        return (
          <main id="main-content">
            <header className="ss-page-head">
              <div className="ss-wrap">
                <Urdu className="ss-page-urdu">برادری</Urdu>
                <h1 className="ss-display">Building the Lahore developer community</h1>
                <p className="ss-lead">
                  Outside client work I help organise developer events in Lahore, mostly on logistics and event-day operations.
                </p>
              </div>
            </header>
            <section className="ss-wrap" style={{ paddingBottom: "var(--ss-section)" }} aria-label="Community records">
              <div className="ss-rows">
                {events.map((e) => (
                  <Link key={e.id} href={`/events/${e.slug}`} className="ss-row ss-row-text">
                    <span className="ss-row-id ss-mono">{e.display_date}</span>
                    <div className="ss-row-main">
                      <div className="ss-row-title">
                        <h2 className="ss-h3">{e.title}</h2>
                        <span>{e.organizer}</span>
                      </div>
                      <p>{e.description}</p>
                    </div>
                    <div className="ss-row-meta">
                      <span className="ss-row-role">{e.role}</span>
                      <span className="ss-mono ss-muted">{e.category}</span>
                    </div>
                    <ArrowUpRight className="ss-row-arrow" size={22} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </section>
            <section className="ss-wrap" style={{ paddingBottom: "var(--ss-section)" }} aria-labelledby="gallery-title">
              <SectionHead urdu="یادیں" id="gallery-title" title="From the workshops" note="Build with AI sessions and AI Seekho Builder's Day, organised with GDG Cloud Lahore in 2026." />
              <Gallery photos={communityGallery} />
            </section>
          </main>
        );
      }}
    </PublicPageShell>
  );
}
