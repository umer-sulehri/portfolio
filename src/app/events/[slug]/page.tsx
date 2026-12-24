import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, ExternalLink, MapPin } from "lucide-react";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { PARTICIPATION_LABELS } from "@/lib/site/participation";
import { getRecordByField } from "@/lib/db/repository";
import type { EventItem } from "@/types/cms";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const evt = await getRecordByField<EventItem>("events", "slug", slug);
  const { previewMode } = await loadPublicContext();
  if (!evt || (!previewMode && evt.status !== "published")) return { title: "Event Not Found" };
  return {
    title: evt.seo_title || evt.title,
    description: evt.seo_description || evt.description,
    alternates: { canonical: `/events/${evt.slug}` },
    openGraph: {
      title: evt.seo_title || evt.title,
      description: evt.seo_description || evt.description,
      images: [evt.cover_image_url || "/opengraph-image"],
    },
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { previewMode } = await loadPublicContext();
  const evt = await getRecordByField<EventItem>("events", "slug", slug);
  if (!evt || (!previewMode && evt.status !== "published")) {
    notFound();
  }

  return (
    <PublicPageShell>
      {() => (
        <main id="main-content" className="py-16 md:py-24">
          <div className="editorial-container space-y-12">
            <Link
              href="/events"
              className="inline-flex items-center gap-2 text-xs font-mono-label text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Speaking & Events</span>
            </Link>

            <header className="space-y-6 border-b hairline-border pb-10">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 text-[11px] font-mono-label border border-[var(--accent)] text-[var(--accent)]">
                  {PARTICIPATION_LABELS[evt.participation_type] || evt.participation_type}
                </span>
                <span className="text-xs font-mono-label text-[var(--muted)]">
                  {evt.category}
                </span>
              </div>

              <h1 className="ss-display text-5xl sm:text-7xl text-[var(--ink)]">
                {evt.title}
              </h1>

              <div className="flex flex-wrap gap-6 text-sm text-[var(--muted)]">
                <span className="inline-flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[var(--accent)]" />
                  {evt.display_date || evt.event_date}
                </span>
                {evt.venue || evt.location ? (
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[var(--accent)]" />
                    {[evt.venue, evt.location].filter(Boolean).join(" · ")}
                  </span>
                ) : null}
                {evt.organizer ? <span>Organized by {evt.organizer}</span> : null}
              </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-8 space-y-8">
                <section className="grid gap-4">
                  <h2 className="ss-h3 text-[var(--ink)]">
                    Overview
                  </h2>
                  <p className="text-base text-[var(--muted)] leading-relaxed whitespace-pre-line">
                    {evt.description}
                  </p>
                </section>

                {evt.role_responsibilities.length > 0 ? (
                  <section className="grid gap-4">
                    <h2 className="ss-h3 text-[var(--ink)]">
                      Role & Responsibilities ({evt.role})
                    </h2>
                    <ul className="space-y-2.5">
                      {evt.role_responsibilities.map((r, i) => (
                        <li
                          key={i}
                          className="border hairline-border bg-[var(--surface)]/50 px-5 py-3.5 text-sm text-[var(--ink)]/90"
                        >
                          {r}
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                {evt.gallery_urls.length > 0 ? (
                  <section className="grid gap-4">
                    <h2 className="ss-h3 text-[var(--ink)]">
                      Event Gallery
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {evt.gallery_urls.map((url, idx) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          key={idx}
                          src={url}
                          alt={`${evt.title} photo ${idx + 1}`}
                          className="w-full border hairline-border object-cover"
                        />
                      ))}
                    </div>
                  </section>
                ) : null}
              </div>

              <aside className="lg:col-span-4 space-y-5">
                {evt.theme ? (
                  <div className="border hairline-border bg-[var(--surface)]/50 p-6">
                    <p className="font-mono-label text-[10px] text-[var(--muted)]">
                      Event Theme
                    </p>
                    <p className="font-display text-2xl text-[var(--ink)] mt-1">
                      {evt.theme}
                    </p>
                  </div>
                ) : null}

                {evt.topics_covered.length > 0 ? (
                  <div className="border hairline-border bg-[var(--surface)]/50 p-6 space-y-3">
                    <p className="font-mono-label text-[10px] text-[var(--muted)]">
                      Topics & Focus Areas
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {evt.topics_covered.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-1 text-xs border hairline-border text-[var(--ink)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                {evt.collaborators.length > 0 ? (
                  <div className="border hairline-border bg-[var(--surface)]/50 p-6 space-y-2">
                    <p className="font-mono-label text-[10px] text-[var(--muted)]">
                      Collaborators
                    </p>
                    <p className="text-sm text-[var(--ink)]">
                      {evt.collaborators.join(", ")}
                    </p>
                  </div>
                ) : null}

                <div className="flex flex-col gap-2">
                  {evt.event_url ? (
                    <a
                      href={evt.event_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-between border hairline-border px-4 py-3 text-xs font-mono-label hover:border-[var(--accent)]"
                    >
                      <span>Event Website</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : null}
                  {evt.linkedin_post_url ? (
                    <a
                      href={evt.linkedin_post_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-between border hairline-border px-4 py-3 text-xs font-mono-label hover:border-[var(--accent)]"
                    >
                      <span>LinkedIn Coverage</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : null}
                </div>
              </aside>
            </div>
          </div>
        </main>
      )}
    </PublicPageShell>
  );
}
