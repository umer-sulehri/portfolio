import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PublicPageShell } from "@/components/public/PublicPageShell";
import { getRegistration } from "@/lib/db/registrations";
import { getRecordById } from "@/lib/db/repository";
import { eventDate } from "@/lib/site/events";
import type { EventItem } from "@/types/cms";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your registration", robots: { index: false, follow: false }, referrer: "no-referrer" };

const DECISION = {
  pending: { tone: "progress", title: "Waiting for approval", text: "Your request has been received and is being reviewed. Come back to this page to see the decision." },
  approved: { tone: "live", title: "You're approved", text: "Your seat is confirmed. See you there." },
  declined: { tone: "done", title: "Not approved this time", text: "There is no seat for you at this event. Thank you for your interest." },
} as const;

/** The decision on one registration. Whoever has the link sees it, so it shows no personal details. */
export default async function RequestPage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  const registration = await getRegistration(id);
  const event = registration && (await getRecordById<EventItem>("events", registration.event_id));
  if (!registration || !event || event.slug !== slug) notFound();
  const { tone, title, text } = DECISION[registration.status];

  return (
    <PublicPageShell>
      {() => (
        <main id="main-content">
          <header className="ss-page-head">
            <div className="ss-wrap">
              <div className="ss-head-rule ss-mono">
                <Link href={`/events/${event.slug}`} className="ss-back">
                  <ArrowLeft size={14} aria-hidden="true" /> {event.title}
                </Link>
              </div>
              <h1 className="ss-display">{title}</h1>
              <p className="ss-lead">{text}</p>
              <div className="ss-sheet" style={{ marginTop: "2rem", maxWidth: "36rem" }}>
                <dl className="ss-dl">
                  <div>
                    <dt>Status</dt>
                    <dd>
                      <span className="ss-status" data-tone={tone}>
                        {registration.status}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt>Event</dt>
                    <dd>{event.title}</dd>
                  </div>
                  <div>
                    <dt>Date</dt>
                    <dd>{eventDate(event)}</dd>
                  </div>
                  {event.venue || event.location ? (
                    <div>
                      <dt>Place</dt>
                      <dd>{[event.venue, event.location].filter(Boolean).join(", ")}</dd>
                    </div>
                  ) : null}
                </dl>
              </div>
            </div>
          </header>
        </main>
      )}
    </PublicPageShell>
  );
}
