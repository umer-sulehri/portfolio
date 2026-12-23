import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import type { PublicBundle } from "@/lib/db/repository";
import type { Experience } from "@/types/cms";
import { communityGallery } from "@/content/gallery";
import { presentation } from "@/content/presentation";
import { experiencePeriod, hostOf, isTraining, projectCover, socialUrl } from "@/lib/site/helpers";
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

  const published = projects.filter((p) => p.status === "published");
  const flagship = published.find((p) => p.slug === presentation.flagshipSlug);
  const venture = published.find((p) => p.slug === presentation.ventureSlug);
  const selected = published
    .filter((p) => p.is_featured && p.slug !== flagship?.slug && p.slug !== venture?.slug)
    .sort((a, b) => a.sort_order - b.sort_order)
    .slice(0, 5);

  const exp = experiences.filter((e) => e.status === "published").sort((a, b) => a.sort_order - b.sort_order);
  const career = exp.filter((e) => e.organization === presentation.careerOrganization);
  const others = exp.filter((e) => e.organization !== presentation.careerOrganization);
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

  const community = events.filter((e) => e.status === "published").sort((a, b) => a.sort_order - b.sort_order).slice(0, 4);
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

  return (
    <main id="main-content">
      {/* Hero */}
      <SpecHero
        name={profile.full_name}
        nameUrdu={presentation.nameUrdu}
        headline={profile.headline}
        bio={profile.short_bio}
        location={profile.location}
        timezone={presentation.timezone}
        timezoneLabel={presentation.timezoneLabel}
        remoteNote={presentation.remoteNote}
        portrait={profile.profile_image_url || "/images/umer-portrait.png"}
        cvUrl={cvUrl}
        now={current ? { position: current.position, organization: current.organization } : null}
        stack={visibleSkills.map((s) => s.name)}
      />

      {/* Two threads */}
      {threads.length === 2 ? (
        <section className="ss-section" aria-labelledby="threads-title">
          <div className="ss-wrap">
            <SectionHead
              urdu="تانا بانا"
              id="threads-title"
              title="Engineering and delivery, woven together"
              note="I came to project management from the codebase. I can write the spec and read the pull request."
            />
            <div className="ss-threads">
              <Thread thread={threads[0]} />
              <Braid />
              <Thread thread={threads[1]} />
            </div>
          </div>
        </section>
      ) : null}

      {/* Flagship */}
      {flagship ? (
        <section className="ss-section" aria-labelledby="flagship-title">
          <div className="ss-wrap">
            <SectionHead
              urdu="تعمیر"
              aside={<span className="ss-status" data-tone="progress">In progress</span>}
              id="flagship-title"
              title="What I'm building now"
            />
            <div className="ss-flagship">
              <Reveal className="ss-flagship-copy">
                <p className="ss-mono ss-muted" style={{ margin: 0 }}>
                  {flagship.category} · {flagship.duration}
                </p>
                <h3 className="ss-display ss-flagship-title">{flagship.title}</h3>
                <p className="ss-lead">{flagship.short_description}</p>
                <Shot src={projectCover(flagship)} alt={`${flagship.title} menu page`} />
                <ul className="ss-modules" aria-label={`${flagship.title} modules`}>
                  {presentation.flagshipModules.map((m) => (
                    <li key={m.label}>
                      {m.label}
                      <span>{m.note}</span>
                    </li>
                  ))}
                </ul>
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
      ) : null}

      {/* Selected work */}
      {selected.length ? (
        <section className="ss-section" aria-labelledby="work-title">
          <div className="ss-wrap">
            <SectionHead
              urdu="کام"
              id="work-title"
              title="Products you can open right now"
              note="Marketplaces, SaaS and online stores. Each has a short case study with the problem, my part and the stack."
              aside={
                <Link className="ss-link" href="/work">
                  All {published.length} projects <ArrowRight size={14} aria-hidden="true" />
                </Link>
              }
            />
            <WorkStack projects={selected} />
          </div>
        </section>
      ) : null}

      {/* Experience */}
      {exp.length ? (
        <section className="ss-section ss-band" id="experience" aria-labelledby="experience-title" style={{ scrollMarginTop: "4rem" }}>
          <div className="ss-wrap">
            <SectionHead
              urdu="سفر"
              id="experience-title"
              title="From developer to project manager"
              note={`${presentation.careerOrganization} promoted me after two and a half years of full-stack work. The code background is why I am useful as a PM.`}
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
      ) : null}

      {/* Unova */}
      {venture ? (
        <section className="ss-section ss-venture-band" aria-labelledby="venture-title">
          <JaliField cell={80} rippleOnEnter />
          <div className="ss-wrap ss-venture">
            <Reveal>
              <Urdu className="ss-venture-urdu">آغاز</Urdu>
              <h2 className="ss-display ss-venture-title" id="venture-title">
                {venture.title}
              </h2>
              <p className="ss-lead">{venture.full_case_study}</p>
              <p className="ss-venture-since">Founder, {ventureRole ? experiencePeriod(ventureRole) : venture.duration}</p>
              <div className="ss-ctas">
                <Link className="ss-btn ss-btn-primary" href={`/work/${venture.slug}`}>
                  About {venture.title} <ArrowRight size={16} aria-hidden="true" />
                </Link>
                {venture.live_url ? (
                  <a className="ss-btn ss-btn-ghost" href={venture.live_url} target="_blank" rel="noreferrer">
                    {hostOf(venture.live_url)} <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </Reveal>
            <Reveal className="ss-venture-side" delay={90}>
              <Shot src={projectCover(venture)} alt={`${venture.title} website`} />
              <ul className="ss-services">
                {presentation.ventureServices.map((s) => (
                  <li key={s}>
                    <Star size={16} />
                    {s}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* Capabilities */}
      {visibleSkills.length ? (
        <section className="ss-section" id="skills" aria-labelledby="caps-title">
          <div className="ss-wrap">
            <SectionHead urdu="ہنر" id="caps-title" title="The tools of the craft" note="Engineering, cloud and delivery, grouped by where each one earns its place." />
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
      ) : null}

      {/* Community */}
      <section className="ss-section" id="community" aria-labelledby="community-title">
        <div className="ss-wrap">
          <SectionHead
            urdu="برادری"
            id="community-title"
            title="Rooms full of people building"
            note="Workshops and builder days I helped organise with GDG Cloud Lahore in 2026."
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
                    <span className="ss-muted">{e.display_date}</span>
                    <h3 className="ss-h3">{e.title}</h3>
                    <p>{e.role}</p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
          <Gallery photos={communityGallery} />
        </div>
      </section>

      {/* Education */}
      {degree ? (
        <section className="ss-section" aria-labelledby="education-title">
          <div className="ss-wrap ss-two">
            <SectionHead urdu="تعلیم" id="education-title" title="Education" />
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
      ) : null}

      {/* Contact */}
      <section className="ss-section" id="contact" aria-labelledby="contact-title">
        <div className="ss-wrap">
          <SectionHead urdu="رابطہ" id="contact-title" title="Hiring for a remote team, or have a project in mind?" />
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
      </section>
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
