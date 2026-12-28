import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Image from "@/components/site/SiteImage";
import { EventStats } from "@/components/site/EventStats";
import { RegisterForm } from "@/components/site/RegisterForm";
import { Reveal } from "@/components/site/Reveal";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { countApproved } from "@/lib/db/registrations";
import { getRecordByField } from "@/lib/db/repository";
import { eventDate, eventExtras, isUpcoming, longDate, registrationState } from "@/lib/site/events";
import { PARTICIPATION_LABELS } from "@/lib/site/participation";
import { withName } from "@/lib/site/seo";
import { getSiteContent } from "@/lib/site/site-content";
import type { EventItem } from "@/types/cms";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const evt = await getRecordByField<EventItem>("events", "slug", slug);
  const { bundle, previewMode } = await loadPublicContext();
  if (!evt || (!previewMode && evt.status !== "published")) return { title: "Event Not Found" };
  const title = withName(evt.seo_title || evt.title, getSiteContent(bundle.profile).knownAs);
  const description = evt.seo_description || evt.description;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/events/${evt.slug}` },
    openGraph: { title, description, images: [evt.cover_image_url || "/opengraph-image"] },
  };
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params;
  const { bundle, previewMode } = await loadPublicContext();
  const evt = await getRecordByField<EventItem>("events", "slug", slug);
  if (!evt || (!previewMode && evt.status !== "published")) notFound();

  const extras = eventExtras(bundle.profile, evt.id);
  const upcoming = isUpcoming(evt, extras);
  const approved = extras.registration ? await countApproved(evt.id) : 0;
  const state = registrationState(evt, extras, approved);
  const place = [evt.venue, evt.location].filter(Boolean).join(", ");
  const stats = [...extras.stats, ...(!upcoming && approved ? [{ label: "Approved registrations", value: String(approved) }] : [])];
  const links = [
    { url: evt.event_url, label: "Event website" },
    { url: upcoming && state === "none" ? evt.registration_url : "", label: "Register" },
    { url: evt.linkedin_post_url, label: "LinkedIn post" },
    { url: evt.slides_url, label: "Slides" },
    { url: evt.video_url, label: "Video" },
  ].filter((l) => l.url);

  const facts: [string, string][] = [
    ["Date", eventDate(evt)],
    ["Duration", evt.duration],
    ["Place", place],
    ["Organiser", evt.organizer],
    ["My role", evt.role || PARTICIPATION_LABELS[evt.participation_type] || ""],
    ["Theme", evt.theme],
    ["Speakers", evt.speakers.join(", ")],
    ["With", evt.collaborators.join(", ")],
  ];

  return (
    <PublicPageShell>
      {() => (
        <main id="main-content">
          <header className="ss-page-head">
            <div className="ss-wrap">
              <div className="ss-head-rule ss-mono">
                <Link href="/events" className="ss-back">
                  <ArrowLeft size={14} aria-hidden="true" /> Events
                </Link>
                <span className="ss-head-aside">
                  <span className="ss-status" data-tone={state === "open" ? "live" : upcoming ? "progress" : "done"}>
                    {state === "open" ? "Registration open" : state === "full" ? "Seats full" : upcoming ? "Coming up" : "Past event"}
                  </span>
                </span>
              </div>
              {evt.status !== "published" ? (
                <p className="ss-mono" style={{ color: "var(--ss-accent-text)", margin: "1rem 0 0" }}>
                  Draft preview: not visible to the public
                </p>
              ) : null}
              <h1 className="ss-display">{evt.title}</h1>
              {evt.description ? <p className="ss-lead" style={{ whiteSpace: "pre-line" }}>{evt.description}</p> : null}
              <EventStats stats={stats} large />
            </div>
          </header>

          <div className="ss-wrap" style={{ paddingBottom: "var(--ss-section)" }}>
            <div className="ss-case-grid">
              <div className="ss-case-body">
                {evt.cover_image_url ? (
                  <div className="ss-cover ss-event-cover">
                    <Image src={evt.cover_image_url} alt={`${evt.title}${evt.venue ? ` at ${evt.venue}` : ""}`} fill priority sizes="(max-width: 999px) 100vw, 720px" />
                  </div>
                ) : null}
                {state !== "none" ? (
                  <section className="ss-register" id="register" aria-labelledby="register-title">
                    <h2 className="ss-h2" id="register-title">
                      {state === "open" ? "Register" : state === "full" ? "All seats are taken" : "Registration is closed"}
                    </h2>
                    {state === "open" ? (
                      <>
                        {extras.capacity || extras.closesOn ? (
                          <p className="ss-muted">
                            {[extras.capacity ? `${extras.capacity - approved} of ${extras.capacity} seats left` : "", extras.closesOn ? `Open until ${longDate(extras.closesOn)}` : ""].filter(Boolean).join(" · ")}
                          </p>
                        ) : null}
                        <RegisterForm eventId={evt.id} ownerName={getSiteContent(bundle.profile).knownAs} />
                      </>
                    ) : null}
                  </section>
                ) : null}
                {evt.topics_covered.length ? (
                  <Reveal className="ss-case-block">
                    <h2>Topics</h2>
                    <ul>
                      {evt.topics_covered.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </Reveal>
                ) : null}
                {evt.role_responsibilities.length ? (
                  <Reveal className="ss-case-block">
                    <h2>My part</h2>
                    <ul>
                      {evt.role_responsibilities.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </Reveal>
                ) : null}
                {evt.gallery_urls.length ? (
                  <Reveal className="ss-case-block">
                    <h2>Photos</h2>
                    <div className="ss-two" style={{ gap: "1rem" }}>
                      {evt.gallery_urls.map((url, i) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={url} src={url} alt={`${evt.title}, photo ${i + 1}`} loading="lazy" style={{ width: "100%", borderRadius: 12 }} />
                      ))}
                    </div>
                  </Reveal>
                ) : null}
              </div>

              <aside className="ss-case-aside" aria-label="Event details">
                <div className="ss-sheet">
                  <dl className="ss-dl">
                    {facts.map(([label, value]) =>
                      value ? (
                        <div key={label}>
                          <dt>{label}</dt>
                          <dd>{value}</dd>
                        </div>
                      ) : null
                    )}
                    {links.length ? (
                      <div>
                        <dt>Links</dt>
                        <dd style={{ display: "grid", gap: "0.4rem", justifyItems: "start" }}>
                          {links.map((l) => (
                            <a key={l.label} className="ss-link" href={l.url} target="_blank" rel="noreferrer">
                              {l.label} <ArrowUpRight size={14} aria-hidden="true" />
                            </a>
                          ))}
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                </div>
              </aside>
            </div>
          </div>
        </main>
      )}
    </PublicPageShell>
  );
}
