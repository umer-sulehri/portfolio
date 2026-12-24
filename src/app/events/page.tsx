import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Gallery } from "@/components/site/Gallery";
import { SectionHead } from "@/components/site/SectionHead";
import { getSiteContent } from "@/lib/site/site-content";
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
        const { pages, gallery } = getSiteContent(bundle.profile);
        const talks = bundle.speaking
          .filter((t) => t.status === "published" || previewMode)
          .sort((a, b) => a.sort_order - b.sort_order);
        return (
          <main id="main-content">
            <header className="ss-page-head">
              <div className="ss-wrap">
                <Urdu className="ss-page-urdu">{pages.events.urdu}</Urdu>
                <h1 className="ss-display">{pages.events.title}</h1>
                {pages.events.note ? <p className="ss-lead">{pages.events.note}</p> : null}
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
            {talks.length ? (
              <section className="ss-wrap" style={{ paddingBottom: "var(--ss-section)" }} aria-labelledby="talks-title">
                <SectionHead urdu={pages.speaking.urdu} id="talks-title" title={pages.speaking.title} note={pages.speaking.note} />
                <ul className="ss-index">
                  {talks.map((t) => {
                    const link = t.video_url || t.slides_url || t.event_url;
                    return (
                      <li key={t.id}>
                        <div className="ss-index-item">
                          <span className="ss-muted">{t.display_date}</span>
                          <h3 className="ss-h3">{link ? <a href={link} target="_blank" rel="noreferrer">{t.title}</a> : t.title}</h3>
                          <p>{[t.role, t.event_name, t.location].filter(Boolean).join(" · ")}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ) : null}
            {gallery.length ? <section className="ss-wrap" style={{ paddingBottom: "var(--ss-section)" }} aria-labelledby="gallery-title">
              <SectionHead urdu={pages.gallery.urdu} id="gallery-title" title={pages.gallery.title} note={pages.gallery.note} />
              <Gallery photos={gallery} />
            </section> : null}
          </main>
        );
      }}
    </PublicPageShell>
  );
}
