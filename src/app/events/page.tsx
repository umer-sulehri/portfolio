import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Image from "@/components/site/SiteImage";
import { EventStats } from "@/components/site/EventStats";
import { Gallery } from "@/components/site/Gallery";
import { Reveal } from "@/components/site/Reveal";
import { SectionHead } from "@/components/site/SectionHead";
import { TileArt } from "@/components/site/TileArt";
import { Urdu } from "@/components/site/Urdu";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { countApproved } from "@/lib/db/registrations";
import { eventDate, registrationState, splitEvents, totalAttendance } from "@/lib/site/events";
import { pageMeta } from "@/lib/site/seo";
import { getSiteContent } from "@/lib/site/site-content";
import type { EventItem } from "@/types/cms";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { bundle } = await loadPublicContext();
  return pageMeta(bundle, "/events", {
    title: "Events and workshops",
    description: "Developer events and workshops, past and upcoming.",
  });
}

const TONES = ["lapis", "teal", "mustard", "brick"] as const;

function Cover({ event, seed, sizes }: { event: EventItem; seed: number; sizes: string }) {
  return (
    <span className="ss-event-photo" data-tone={TONES[seed % TONES.length]}>
      {event.cover_image_url ? <Image src={event.cover_image_url} alt="" fill sizes={sizes} /> : <TileArt seed={seed} />}
    </span>
  );
}

const place = (e: EventItem) => [e.venue, e.location].filter(Boolean).join(", ");

export default async function EventsPage() {
  const { bundle } = await loadPublicContext();
  const limited = splitEvents(bundle.events, bundle.profile).upcoming.filter((r) => r.extras.registration && r.extras.capacity);
  const approved = new Map(await Promise.all(limited.map(async (r) => [r.event.id, await countApproved(r.event.id)] as const)));

  return (
    <PublicPageShell>
      {({ bundle, previewMode }) => {
        const { upcoming, past } = splitEvents(
          bundle.events.filter((e) => e.status === "published" || previewMode),
          bundle.profile
        );
        const { pages, gallery } = getSiteContent(bundle.profile);
        const talks = bundle.speaking
          .filter((t) => t.status === "published" || previewMode)
          .sort((a, b) => a.sort_order - b.sort_order);

        const venues = new Set(past.map((r) => r.event.venue.trim().toLowerCase()).filter(Boolean)).size;
        const people = totalAttendance(past);
        const totals = [
          ...(past.length ? [{ label: past.length === 1 ? "Event so far" : "Events so far", value: String(past.length) }] : []),
          ...(venues > 1 ? [{ label: "Host venues", value: String(venues) }] : []),
          ...(people ? [{ label: "People attended", value: people }] : []),
        ];
        const used = new Set(bundle.events.map((e) => e.cover_image_url));
        const photos = gallery.filter((p) => !used.has(p.src));

        return (
          <main id="main-content">
            <header className="ss-page-head">
              <div className="ss-wrap">
                <Urdu className="ss-page-urdu">{pages.events.urdu}</Urdu>
                <h1 className="ss-display">{pages.events.title}</h1>
                {pages.events.note ? <p className="ss-lead">{pages.events.note}</p> : null}
                <EventStats stats={totals} large />
              </div>
            </header>

            {upcoming.length ? (
              <section className="ss-wrap ss-events-block" aria-labelledby="upcoming-title">
                <h2 className="ss-h2" id="upcoming-title">
                  Coming up
                </h2>
                <ul className="ss-upcoming">
                  {upcoming.map(({ event, extras }, i) => (
                    <Reveal as="li" key={event.id}>
                      <Link href={`/events/${event.slug}`}>
                        <Cover event={event} seed={i} sizes="(max-width: 899px) 90vw, 560px" />
                        <span className="ss-upcoming-body">
                          <span className="ss-muted">{[eventDate(event), place(event)].filter(Boolean).join(" · ")}</span>
                          <h3 className="ss-h2">{event.title}</h3>
                          <p>{event.description}</p>
                          <span className="ss-btn ss-btn-primary">
                            {registrationState(event, extras, approved.get(event.id) ?? 0) === "open" ? "Register" : "See details"} <ArrowRight size={16} aria-hidden="true" />
                          </span>
                        </span>
                      </Link>
                    </Reveal>
                  ))}
                </ul>
              </section>
            ) : null}

            {past.length ? (
              <section className="ss-wrap ss-events-block" aria-labelledby="past-title">
                <h2 className="ss-h2" id="past-title">
                  Past events
                </h2>
                <ul className="ss-events">
                  {past.map(({ event, extras }, i) => (
                    <Reveal as="li" key={event.id} delay={(i % 3) * 90}>
                      <Link href={`/events/${event.slug}`}>
                        <Cover event={event} seed={i} sizes="(max-width: 699px) 90vw, (max-width: 999px) 45vw, 400px" />
                        <h3 className="ss-h3">{event.title}</h3>
                        <span className="ss-muted">{[eventDate(event), event.venue || event.location].filter(Boolean).join(" · ")}</span>
                        {event.role ? <span>{event.role}</span> : null}
                      </Link>
                      <EventStats stats={extras.stats.slice(0, 3)} />
                    </Reveal>
                  ))}
                </ul>
              </section>
            ) : null}

            {talks.length ? (
              <section className="ss-wrap ss-events-block" aria-labelledby="talks-title">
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

            {photos.length ? (
              <section className="ss-wrap ss-events-block" aria-labelledby="gallery-title">
                <SectionHead urdu={pages.gallery.urdu} id="gallery-title" title={pages.gallery.title} note={pages.gallery.note} />
                <Gallery photos={photos} />
              </section>
            ) : null}
          </main>
        );
      }}
    </PublicPageShell>
  );
}
