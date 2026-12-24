import type { Metadata } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { projectGraph, withName } from "@/lib/site/seo";
import { getSiteContent } from "@/lib/site/site-content";
import Image from "@/components/site/SiteImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { getRecordByField } from "@/lib/db/repository";
import type { Project } from "@/types/cms";
import { hostOf, projectCover, projectStatus } from "@/lib/site/helpers";
import { Reveal } from "@/components/site/Reveal";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getRecordByField<Project>("projects", "slug", slug);
  const { bundle, previewMode } = await loadPublicContext();
  if (!project || (!previewMode && project.status !== "published")) return { title: "Project Not Found" };
  const image = project.og_image_url || project.cover_image_url;
  const { knownAs } = getSiteContent(bundle.profile);
  return {
    title: { absolute: withName(project.seo_title || `${project.title} case study`, knownAs) },
    description: project.seo_description || project.short_description,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      title: project.seo_title || project.title,
      description: project.seo_description || project.short_description,
      type: "article",
      images: image ? [image] : ["/opengraph-image"],
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { previewMode } = await loadPublicContext();
  const project = await getRecordByField<Project>("projects", "slug", slug);

  if (!project || (!previewMode && project.status !== "published")) {
    notFound();
  }

  const status = projectStatus(project);

  return (
    <PublicPageShell>
      {({ bundle }) => {
        const list = bundle.projects
          .filter((p) => p.status === "published" || previewMode)
          .sort((a, b) => a.sort_order - b.sort_order);
        const position = list.findIndex((p) => p.id === project.id);
        const prev = position > 0 ? list[position - 1] : null;
        const nextProject = position >= 0 && position < list.length - 1 ? list[position + 1] : null;
        const cover = projectCover(project);
        const related = bundle.achievements.filter((a) => a.related_project_id === project.id);

        return (
          <main id="main-content">
            <JsonLd data={projectGraph(bundle, project, cover)} />
            <header className="ss-page-head">
              <div className="ss-wrap">
                <div className="ss-head-rule ss-mono">
                  <Link href="/work" className="ss-back">
                    <ArrowLeft size={14} aria-hidden="true" /> Work
                  </Link>
                  <span className="ss-head-aside">
                    <span className="ss-status" data-tone={status.tone}>
                      {status.label}
                    </span>
                  </span>
                </div>
                {project.status === "draft" ? (
                  <p className="ss-mono" style={{ color: "var(--ss-accent-text)", margin: "1rem 0 0" }}>
                    Draft preview: not visible to the public
                  </p>
                ) : null}
                <h1 className="ss-display">{project.title}</h1>
                {project.subtitle ? (
                  <p className="ss-hero-support" style={{ marginTop: "0.75rem" }}>
                    {project.subtitle}
                  </p>
                ) : null}
                <p className="ss-lead">{project.short_description}</p>
              </div>
            </header>

            <div className="ss-wrap" style={{ paddingBottom: "var(--ss-section)" }}>
              {cover ? (
                <div className="ss-cover">
                  <Image src={cover} alt={`${project.title} screenshot`} fill priority sizes="(max-width: 1240px) 100vw, 1200px" />
                </div>
              ) : null}

              <div className="ss-case-grid">
                <div className="ss-case-body">
                  {project.full_case_study ? (
                    <Reveal className="ss-case-block">
                      <h2>Overview</h2>
                      <p>{project.full_case_study}</p>
                    </Reveal>
                  ) : null}
                  {project.challenge ? (
                    <Reveal className="ss-case-block">
                      <h2>Problem</h2>
                      <p>{project.challenge}</p>
                    </Reveal>
                  ) : null}
                  {project.solution ? (
                    <Reveal className="ss-case-block">
                      <h2>Approach</h2>
                      <p>{project.solution}</p>
                    </Reveal>
                  ) : null}
                  {project.responsibilities.length ? (
                    <Reveal className="ss-case-block">
                      <h2>What I did</h2>
                      <ul>
                        {project.responsibilities.map((r) => (
                          <li key={r}>{r}</li>
                        ))}
                      </ul>
                    </Reveal>
                  ) : null}
                  {project.technical_architecture ? (
                    <Reveal className="ss-case-block">
                      <h2>Architecture</h2>
                      <p>{project.technical_architecture}</p>
                    </Reveal>
                  ) : null}
                  {project.outcomes.length ? (
                    <Reveal className="ss-case-block">
                      <h2>Outcome</h2>
                      <ul>
                        {project.outcomes.map((o) => (
                          <li key={o}>{o}</li>
                        ))}
                      </ul>
                    </Reveal>
                  ) : null}
                  {project.demo_video_url ? (
                    <Reveal className="ss-case-block">
                      <h2>Demo</h2>
                      <video src={project.demo_video_url} controls style={{ width: "100%", border: "1px solid var(--ss-line)" }} />
                    </Reveal>
                  ) : null}
                  {project.gallery_urls.length ? (
                    <Reveal className="ss-case-block">
                      <h2>Screens</h2>
                      <div className="ss-two" style={{ gap: "1rem" }}>
                        {project.gallery_urls.map((url, i) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            key={url}
                            src={url}
                            alt={`${project.title} screen ${i + 1}`}
                            loading="lazy"
                            style={{ width: "100%", border: "1px solid var(--ss-line)" }}
                          />
                        ))}
                      </div>
                    </Reveal>
                  ) : null}
                  {related.length ? (
                    <Reveal className="ss-case-block">
                      <h2>Related milestones</h2>
                      <ul>
                        {related.map((a) => (
                          <li key={a.id}>
                            {a.title} <span className="ss-muted">· {a.display_date}</span>
                          </li>
                        ))}
                      </ul>
                    </Reveal>
                  ) : null}
                </div>

                <aside className="ss-case-aside" aria-label="Project details">
                  <div className="ss-sheet">
                    <dl className="ss-dl">
                      {project.role ? (
                        <div>
                          <dt>Role</dt>
                          <dd>{project.role}</dd>
                        </div>
                      ) : null}
                      {project.duration ? (
                        <div>
                          <dt>Status</dt>
                          <dd>{project.duration}</dd>
                        </div>
                      ) : null}
                      <div>
                        <dt>Type</dt>
                        <dd>{project.category}</dd>
                      </div>
                      {project.team_info ? (
                        <div>
                          <dt>Context</dt>
                          <dd>{project.team_info}</dd>
                        </div>
                      ) : null}
                      {project.technologies.length ? (
                        <div>
                          <dt>Stack</dt>
                          <dd className="ss-tags">
                            {project.technologies.map((t) => (
                              <span className="ss-tag" key={t}>
                                {t}
                              </span>
                            ))}
                          </dd>
                        </div>
                      ) : null}
                      {project.live_url || project.github_url ? (
                        <div>
                          <dt>Links</dt>
                          <dd style={{ display: "grid", gap: "0.4rem" }}>
                            {project.live_url ? (
                              <a className="ss-link" href={project.live_url} target="_blank" rel="noreferrer">
                                {hostOf(project.live_url)} <ArrowUpRight size={14} aria-hidden="true" />
                              </a>
                            ) : null}
                            {project.github_url ? (
                              <a className="ss-link" href={project.github_url} target="_blank" rel="noreferrer">
                                Source code <ArrowUpRight size={14} aria-hidden="true" />
                              </a>
                            ) : null}
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                  </div>
                </aside>
              </div>

              {prev || nextProject ? (
                <nav className="ss-pager" aria-label="More projects">
                  {prev ? (
                    <Link href={`/work/${prev.slug}`}>
                      <span className="ss-mono ss-muted">← Previous</span>
                      <h3 className="ss-h3">{prev.title}</h3>
                    </Link>
                  ) : (
                    <span />
                  )}
                  {nextProject ? (
                    <Link href={`/work/${nextProject.slug}`}>
                      <span className="ss-mono ss-muted">Next →</span>
                      <h3 className="ss-h3">{nextProject.title}</h3>
                    </Link>
                  ) : null}
                </nav>
              ) : null}
            </div>
          </main>
        );
      }}
    </PublicPageShell>
  );
}
