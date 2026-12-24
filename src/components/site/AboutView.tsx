import Image from "./SiteImage";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PublicBundle } from "@/lib/db/repository";
import type { GalleryPhoto } from "@/content/gallery";
import { getSiteContent } from "@/lib/site/site-content";
import { experiencePeriod, isTraining } from "@/lib/site/helpers";
import { Mihrab } from "./Mihrab";
import { Reveal } from "./Reveal";
import { SectionHead } from "./SectionHead";
import { Urdu } from "./Urdu";

export function AboutView({ bundle }: { bundle: PublicBundle }) {
  const { profile, experiences, education, certifications } = bundle;
  const exp = experiences.filter((e) => e.status === "published").sort((a, b) => a.sort_order - b.sort_order);
  const principles = profile.about_blocks.filter((b) => b.isEnabled);
  const certs = certifications.filter((c) => c.status === "published").sort((a, b) => a.sort_order - b.sort_order);
  const { pages, glance, gallery } = getSiteContent(profile);
  const workshop = gallery.find((p) => p.about === "story");
  const auditorium = gallery.find((p) => p.about === "outside");
  const degrees = education.filter((e) => e.status === "published");

  return (
    <main id="main-content">
      <header className="ss-page-head">
        <div className="ss-wrap">
          <div className="ss-about-grid">
            <div>
              <Urdu className="ss-page-urdu">{pages.about.urdu}</Urdu>
              <h1 className="ss-display">{pages.about.title}</h1>
              <p className="ss-lead">{profile.about_intro}</p>
            </div>
            <Mihrab src={profile.profile_image_url || "/images/umer-portrait.png"} alt={`Portrait of ${profile.full_name}`} id="about-arch" priority sizes="(max-width: 899px) 90vw, 384px" />
          </div>
        </div>
      </header>

      {pages.who.note ? (
        <section className="ss-section" style={{ paddingTop: "1rem" }} aria-labelledby="who-title">
          <div className="ss-wrap ss-two">
            <SectionHead urdu={pages.who.urdu} id="who-title" title={pages.who.title} />
            <Reveal className="ss-prose">
              <p>{pages.who.note}</p>
            </Reveal>
          </div>
        </section>
      ) : null}

      <section className="ss-section" style={pages.who.note ? undefined : { paddingTop: "1rem" }} aria-labelledby="story-title">
        <div className="ss-wrap ss-two">
          <div className="ss-story-side">
            <SectionHead urdu={pages.story.urdu} id="story-title" title={pages.story.title} note={pages.story.note} />
            {workshop ? <Photo photo={workshop} sizes="(max-width: 899px) 92vw, 420px" /> : null}
          </div>
          <Reveal className="ss-prose">
            {profile.about_story.split("\n\n").map((para) => (
              <p key={para.slice(0, 32)}>{para}</p>
            ))}
            <dl className="ss-dl ss-glance">
              {glance.map((g) => (
                <div key={g.label}>
                  <dt>{g.label}</dt>
                  <dd>{g.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {principles.length ? (
        <section className="ss-section ss-band" aria-labelledby="principles-title">
          <div className="ss-wrap">
            <SectionHead urdu={pages.principles.urdu} id="principles-title" title={pages.principles.title} note={pages.principles.note || profile.about_philosophy} />
            <div className="ss-principles">
              {principles.map((p, i) => (
                <Reveal className="ss-principle" key={p.id} delay={i * 80}>
                  <h3 className="ss-h3">{p.title}</h3>
                  <p>{p.content}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="ss-section" aria-labelledby="exp-title">
        <div className="ss-wrap">
          <SectionHead urdu={pages.history.urdu} id="exp-title" title={pages.history.title} note={pages.history.note} />
          <ul className="ss-index">
            {exp.map((e) => (
              <li key={e.id}>
                <div className="ss-index-item" style={{ gridTemplateColumns: undefined }}>
                  <span className="ss-mono ss-muted">{experiencePeriod(e)}</span>
                  <span style={{ display: "grid", gap: "0.25rem" }}>
                    <h3 className="ss-h3">{e.position}</h3>
                    <span className="ss-muted" style={{ fontSize: "0.9rem" }}>
                      {e.organization} · {e.employment_type} · {e.location}
                    </span>
                  </span>
                  <p>{e.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {auditorium ? (
        <section className="ss-section" aria-labelledby="outside-title">
          <div className="ss-wrap">
            <SectionHead
              urdu={pages.outside.urdu}
              id="outside-title"
              title={pages.outside.title}
              note={pages.outside.note}
              aside={
                <Link className="ss-link" href="/events">
                  Events and photos <ArrowRight size={14} aria-hidden="true" />
                </Link>
              }
            />
            <Photo photo={auditorium} sizes="(max-width: 1240px) 100vw, 1200px" wide />
          </div>
        </section>
      ) : null}

      <section className="ss-section" aria-labelledby="edu-title">
        <div className="ss-wrap">
          <SectionHead urdu={pages.education.urdu} id="edu-title" title={pages.education.title} note={pages.education.note} />
          <ul className="ss-index">
            {degrees.map((d) => (
              <li key={d.id}>
                <div className="ss-index-item">
                  <span className="ss-mono ss-muted">
                    {d.start_date} — {d.end_date}
                  </span>
                  <h3 className="ss-h3">{d.degree}</h3>
                  <p>
                    {d.institution}
                    {d.grade_or_status ? ` · ${d.grade_or_status}` : ""}
                  </p>
                </div>
              </li>
            ))}
            {certs.map((c) => (
              <li key={c.id}>
                <div className="ss-index-item">
                  <span className="ss-mono ss-muted">{isTraining(c.title) ? "Training" : "Certificate"}</span>
                  <h3 className="ss-h3">{c.title.replace(/\s*\(training\)\s*/i, "")}</h3>
                  <p>
                    {c.issuer}
                    {c.description ? ` · ${c.description}` : ""}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="ss-ctas" style={{ marginTop: "3rem" }}>
            <Link className="ss-btn ss-btn-primary" href="/work">
              See the work <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link className="ss-btn ss-btn-ghost" href="/contact">
              Get in touch
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function Photo({ photo, sizes, wide }: { photo: GalleryPhoto; sizes: string; wide?: boolean }) {
  return (
    <figure className="ss-photo" data-wide={wide ? "true" : undefined}>
      <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes={sizes} />
      <figcaption>
        {photo.title} <span className="ss-muted">· {photo.detail}</span>
      </figcaption>
    </figure>
  );
}
