import Image from "./SiteImage";
import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import type { PublicBundle } from "@/lib/db/repository";
import type { Experience } from "@/types/cms";
import { presentation as defaults } from "@/content/presentation";
import { getSiteContent, type HomeKey } from "@/lib/site/site-content";
import { experiencePeriod, hostOf, isInProgress, isTraining, projectCover, socialUrl } from "@/lib/site/helpers";
import { eventDate, splitEvents } from "@/lib/site/events";
import { Reveal } from "./Reveal";
import { SectionHead } from "./SectionHead";
import { WorkStack } from "./WorkStack";
import { Braid } from "./Braid";
import { Gallery } from "./Gallery";
import { JaliField } from "./JaliField";
import { Star } from "./Star";
import { Urdu } from "./Urdu";
import { SpecHero } from "./SpecHero";
import { CopyEmail } from "./CopyEmail";

export function SpecHome({ bundle, cvUrl, email }: { bundle: PublicBundle; cvUrl: string | null; email: string }) {
  const { profile, projects, experiences, skills, skillCategories, events, education, certifications } = bundle;

  const content = getSiteContent(profile);
  const head = Object.fromEntries(content.home.map((x) => [x.key, x])) as Record<HomeKey, (typeof content.home)[number]>;

  const published = projects.filter((p) => p.status === "published");
  const flagship = published.find((p) => p.slug === content.flagshipSlug);
  const venture = published.find((p) => p.slug === content.ventureSlug);
  const selected = published
    .filter((p) => p.is_featured && p.slug !== flagship?.slug && p.slug !== venture?.slug)
    .sort((a, b) => a.sort_order - b.sort_order)
    .slice(0, content.workLimit);

  const exp = experiences.filter((e) => e.status === "published").sort((a, b) => a.sort_order - b.sort_order);
  const career = exp.filter((e) => e.organization === content.careerOrganization);
  const others = exp.filter((e) => e.organization !== content.careerOrganization);
  const current = career.find((e) => e.is_current) ?? exp.find((e) => e.is_current);
  const ventureRole = others.find((e) => e.organization.toLowerCase() === (venture?.title ?? "").toLowerCase());

  const enabledCats = new Set(skillCategories.filter((c) => c.is_enabled).map((c) => c.id));
  const visibleSkills = skills.filter((s) => s.is_enabled && enabledCats.has(s.category_id)).sort((a, b) => a.sort_order - b.sort_order);
  // Skills read by discipline: what each area contains says more than a self-rated level.
  const capGroups = skillCategories
    .filter((c) => c.is_enabled)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((c) => ({ id: c.id, title: c.name, items: visibleSkills.filter((s) => s.category_id === c.id) }))
    .filter((g) => g.items.length);

  const { upcoming, past } = splitEvents(events.filter((e) => e.status === "published"), profile);
  const community = [...upcoming, ...past].slice(0, 4).map((r) => r.event);
  const degree = education.find((e) => e.status === "published");
  const training = certifications.filter((c) => c.status === "published").sort((a, b) => a.sort_order - b.sort_order);
  const linkedin = socialUrl(bundle, "LinkedIn");
  const github = socialUrl(bundle, "GitHub");
  const developerRole = career.find((e) => !e.is_current);
  // A pillar without its own highlights borrows them from the role that proves it.
  const threads = profile.positioning_pillars.slice(0, 2).map((pillar, i) => {
    const role = i === 0 ? developerRole : current;
    return { ...pillar, points: pillar.highlights.length ? pillar.highlights : role?.responsibilities ?? [] };
  });

  const quotes = bundle.testimonials.filter((t) => t.status === "published").sort((a, b) => a.sort_order - b.sort_order).slice(0, 6);

  const blocks: Record<HomeKey, ReactNode> = {
    threads: threads.length === 2 ? (
        <section className="ss-section" aria-labelledby="threads-title">
          <div className="ss-wrap">
            <SectionHead
              urdu={head.threads.urdu}
              id="threads-title"
              title={head.threads.title}
              note={head.threads.note}
            />
            <div className="ss-threads">
              <Thread thread={threads[0]} />
              <Braid />
              <Thread thread={threads[1]} />
            </div>
          </div>
        </section>
      ) : null,
    flagship: flagship ? (
        <section className="ss-section" aria-labelledby="flagship-title">
          <div className="ss-wrap">
            <SectionHead
              urdu={head.flagship.urdu}
              note={head.flagship.note}
              aside={isInProgress(flagship) ? <span className="ss-status" data-tone="progress">In progress</span> : null}
              id="flagship-title"
              title={head.flagship.title}
            />
            <div className="ss-flagship">
              <Reveal className="ss-flagship-copy">
                <p className="ss-mono ss-muted" style={{ margin: 0 }}>
                  {flagship.category} · {flagship.duration}
                </p>
                <h3 className="ss-display ss-flagship-title">{flagship.title}</h3>
                <p className="ss-lead">{flagship.short_description}</p>
                <Shot src={projectCover(flagship)} alt={`Screenshot of ${flagship.title}`} />
                {content.flagshipModules.length ? <ul className="ss-modules" aria-label={`${flagship.title} modules`}>
                  {content.flagshipModules.map((m) => (
                    <li key={m.label}>
                      {m.label}
                      <span>{m.note}</span>
                    </li>
                  ))}
                </ul> : null}
              </Reveal>
              <Reveal className="ss-sheet" delay={90}>
                <dl className="ss-dl">
                  <div>
                    <dt>Problem</dt>
                    <dd>{flagship.challenge}</dd>
                  </div>
                  <div>
                    <dt>My role</dt>
                    <dd>
                      {flagship.role}
                      {flagship.team_info ? <span className="ss-muted"> · {flagship.team_info}</span> : null}
                    </dd>
                  </div>
                  <div>
                    <dt>Approach</dt>
                    <dd>{flagship.solution}</dd>
                  </div>
                  <div>
                    <dt>Stack</dt>
                    <dd className="ss-tags">
                      {flagship.technologies.map((t) => (
                        <span className="ss-tag" key={t}>
                          {t}
                        </span>
                      ))}
                    </dd>
                  </div>
                  <div>
                    <dt>Links</dt>
                    <dd style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem 1.25rem" }}>
                      <Link className="ss-link" href={`/work/${flagship.slug}`}>
                        Case study <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                      {flagship.github_url ? (
                        <a className="ss-link" href={flagship.github_url} target="_blank" rel="noreferrer">
                          Source on GitHub <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      ) : null}
                    </dd>
                  </div>
                </dl>
              </Reveal>
            </div>
          </div>
        </section>
      ) : null,
    work: selected.length ? (
        <section className="ss-section" aria-labelledby="work-title">
          <div className="ss-wrap">
            <SectionHead
              urdu={head.work.urdu}
              id="work-title"
              title={head.work.title}
              note={head.work.note}
              aside={
                <Link className="ss-link" href="/work">
                  All {published.length} projects <ArrowRight size={14} aria-hidden="true" />
                </Link>
              }
            />
            <WorkStack projects={selected} />
          </div>
        </section>
      ) : null,
    experience: exp.length ? (
        <section className="ss-section ss-band" id="experience" aria-labelledby="experience-title" style={{ scrollMarginTop: "4rem" }}>
          <div className="ss-wrap">
            <SectionHead
              urdu={head.experience.urdu}
              id="experience-title"
              title={head.experience.title}
              note={head.experience.note}
            />
            <div className="ss-versions">
              <Reveal as="ol" className="ss-version-list">
                {career.map((item, i) => (
                  <VersionItem key={item.id} item={item} showPromo={i === 0 && career.length > 1} />
                ))}
              </Reveal>
              {others.length ? (
                <Reveal className="ss-also" delay={90}>
                  <h3 className="ss-h3">Alongside it</h3>
                  {others.map((item) => (
                    <div className="ss-also-item" key={item.id}>
                      <span className="ss-mono ss-muted">{experiencePeriod(item)}</span>
                      <h4>
                        {item.position} · {item.organization}
                      </h4>
                      <p>{item.description}</p>
                    </div>
                  ))}
                </Reveal>
              ) : null}
            </div>
          </div>
        </section>
      ) : null,
    venture: venture ? (
        <section className="ss-section ss-venture-band" aria-labelledby="venture-title">
          <JaliField cell={80} rippleOnEnter />
          <div className="ss-wrap ss-venture">
            <Reveal>
              <Urdu className="ss-venture-urdu">{head.venture.urdu}</Urdu>
              <h2 className="ss-display ss-venture-title" id="venture-title">
                {head.venture.title || venture.title}
              </h2>
              {head.venture.note ? <p className="ss-lead">{head.venture.note}</p> : null}
              <p className="ss-lead">{venture.full_case_study}</p>
              <p className="ss-venture-since">Founder, {ventureRole ? experiencePeriod(ventureRole) : venture.duration}</p>
              <div className="ss-ctas">
                {venture.live_url ? (
                  <a className="ss-btn ss-btn-primary" href={venture.live_url} target="_blank" rel="noopener">
                    Visit {venture.title} <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                ) : null}
                <Link className="ss-btn ss-btn-ghost" href={`/work/${venture.slug}`}>
                  About {venture.title} <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
            <Reveal className="ss-venture-side" delay={90}>
              <Shot src={projectCover(venture)} alt={`${venture.title} website`} />
              {content.ventureServices.length ? <ul className="ss-services">
                {content.ventureServices.map((s) => (
                  <li key={s}>
                    <Star size={16} />
                    {s}
                  </li>
                ))}
              </ul> : null}
            </Reveal>
          </div>
        </section>
      ) : null,
    skills: visibleSkills.length ? (
        <section className="ss-section" id="skills" aria-labelledby="caps-title">
          <div className="ss-wrap">
            <SectionHead urdu={head.skills.urdu} id="caps-title" title={head.skills.title} note={head.skills.note} />
            <div className="ss-caps">
              {capGroups.map((g) => (
                <Reveal className="ss-cap" key={g.id}>
                  <h3>{g.title}</h3>
                  <ul>
                    {g.items.map((s) => (
                      <li key={s.id}>{s.name}</li>
                    ))}
                  </ul>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null,
    community: (<section className="ss-section" id="community" aria-labelledby="community-title">
        <div className="ss-wrap">
          <SectionHead
            urdu={head.community.urdu}
            id="community-title"
            title={head.community.title}
            note={head.community.note}
            aside={
              <Link className="ss-link" href="/events">
                All events <ArrowRight size={14} aria-hidden="true" />
              </Link>
            }
          />
          {community.length ? (
            <ul className="ss-index ss-community-index">
              {community.map((e) => (
                <li key={e.id}>
                  <Link className="ss-index-item" href={`/events/${e.slug}`}>
                    <span className="ss-muted">{eventDate(e)}</span>
                    <h3 className="ss-h3">{e.title}</h3>
                    <p>{e.role || e.venue}</p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
          {content.gallery.length ? <Gallery photos={content.gallery} /> : null}
        </div>
      </section>),
    education: degree ? (
        <section className="ss-section" aria-labelledby="education-title">
          <div className="ss-wrap ss-two">
            <SectionHead urdu={head.education.urdu} id="education-title" title={head.education.title} note={head.education.note} />
                <Reveal className="ss-sheet">
                  <dl className="ss-dl">
                    <div>
                      <dt>Degree</dt>
                      <dd>
                        {degree.degree}, {degree.start_date} to {degree.end_date}
                      </dd>
                    </div>
                    <div>
                      <dt>Institution</dt>
                      <dd>{degree.institution}</dd>
                    </div>
                    {degree.grade_or_status ? (
                      <div>
                        <dt>Result</dt>
                        <dd>{degree.grade_or_status}</dd>
                      </div>
                    ) : null}
                    {training.map((c) => (
                      <div key={c.id}>
                        <dt>{isTraining(c.title) ? "Training" : "Certificate"}</dt>
                        <dd>
                          {c.title.replace(/\s*\(training\)\s*/i, "")}
                          <span className="ss-muted"> · {c.issuer}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Reveal>
          </div>
        </section>
      ) : null,
    contact: (<section className="ss-section" id="contact" aria-labelledby="contact-title">
        <div className="ss-wrap">
          <SectionHead urdu={head.contact.urdu} id="contact-title" title={head.contact.title} note={head.contact.note} />
          <Reveal className="ss-contact">
            <p className="ss-lead" style={{ margin: 0 }}>
              {profile.availability_text}
            </p>
            {email ? (
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem" }}>
                <a className="ss-contact-mail" href={`mailto:${email}`}>
                  {email}
                </a>
                <CopyEmail email={email} />
              </div>
            ) : null}
            <div className="ss-contact-links">
              <Link className="ss-btn ss-btn-primary" href="/contact">
                Send a message <ArrowRight size={16} aria-hidden="true" />
              </Link>
              {linkedin ? (
                <a className="ss-btn ss-btn-ghost" href={linkedin} target="_blank" rel="noreferrer">
                  LinkedIn <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              ) : null}
              {github ? (
                <a className="ss-btn ss-btn-ghost" href={github} target="_blank" rel="noreferrer">
                  GitHub <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              ) : null}
              {cvUrl ? (
                <a className="ss-link" href={cvUrl} download>
                  Download CV <ArrowDown size={14} aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </Reveal>
        </div>
      </section>),
    testimonials: quotes.length ? (
      <section className="ss-section" aria-labelledby="quotes-title">
        <div className="ss-wrap">
          <SectionHead urdu={head.testimonials.urdu} id="quotes-title" title={head.testimonials.title} note={head.testimonials.note} />
          <div className="ss-principles">
            {quotes.map((t) => (
              <Reveal className="ss-principle" key={t.id}>
                <blockquote style={{ margin: 0 }}>{t.quote}</blockquote>
                <p>
                  <strong>{t.author_name}</strong>
                  {[t.author_role, t.author_organization].filter(Boolean).length ? (
                    <span className="ss-muted"> · {[t.author_role, t.author_organization].filter(Boolean).join(", ")}</span>
                  ) : null}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    ) : null,
  };

  return (
    <main id="main-content">
      <SpecHero
        name={profile.full_name}
        nameUrdu={content.nameUrdu}
        headline={profile.headline}
        bio={profile.short_bio}
        location={profile.location}
        timezone={defaults.timezone}
        timezoneLabel={defaults.timezoneLabel}
        remoteNote={content.remoteNote}
        portrait={profile.profile_image_url || "/images/umer-portrait.png"}
        cvUrl={cvUrl}
        workButton={content.workButton}
        cvButton={content.cvButton}
        now={current ? { position: current.position, organization: current.organization } : null}
        stack={visibleSkills.map((s) => s.name)}
      />

      {content.home.map((x) => (x.visible ? <Fragment key={x.key}>{blocks[x.key]}</Fragment> : null))}
    </main>
  );
}

function Shot({ src, alt }: { src: string; alt: string }) {
  if (!src) return null;
  return (
    <div className="ss-shot">
      <Image src={src} alt={alt} fill sizes="(max-width: 999px) 92vw, 600px" />
    </div>
  );
}

function Thread({ thread }: { thread: { title: string; description: string; points: string[] } }) {
  return (
    <Reveal className="ss-thread">
      <h3 className="ss-h3">{thread.title}</h3>
      {thread.description ? <p>{thread.description}</p> : null}
      <ul>
        {thread.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </Reveal>
  );
}

function VersionItem({ item, showPromo }: { item: Experience; showPromo: boolean }) {
  return (
    <>
      <li className="ss-version" data-current={item.is_current ? "true" : "false"}>
        <p className="ss-version-meta">{experiencePeriod(item)}</p>
        <h3 className="ss-h3">{item.position}</h3>
        <p className="ss-version-org">
          {item.organization} · {item.employment_type}
        </p>
        <p>{item.description}</p>
        <div className="ss-tags">
          {item.skills.slice(0, 6).map((s) => (
            <span className="ss-tag" key={s}>
              {s}
            </span>
          ))}
        </div>
      </li>
      {showPromo ? (
        <li aria-hidden="true" style={{ listStyle: "none" }}>
          <span className="ss-promo">Promoted in {item.start_date}</span>
        </li>
      ) : null}
    </>
  );
}
