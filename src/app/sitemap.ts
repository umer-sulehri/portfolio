import { resolveBaseUrl } from "@/lib/site/base-url";
import type { MetadataRoute } from "next";
import { getPublicPortfolioBundle } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const bundle = await getPublicPortfolioBundle(false);
  const baseUrl = resolveBaseUrl(bundle.site.canonical_base_url);

  const latest = (rows: { updated_at: string }[]) => new Date(Math.max(...rows.map((r) => Date.parse(r.updated_at)), Date.parse(bundle.profile.updated_at)));
  const hidden = new Set(bundle.seoPages.filter((s) => s.no_index).map((s) => s.route_path));
  const staticRoutes = [
    { route: "/", rows: [...bundle.projects, ...bundle.experiences, ...bundle.events] },
    { route: "/about", rows: [...bundle.experiences, ...bundle.education, ...bundle.certifications] },
    { route: "/work", rows: bundle.projects },
    { route: "/events", rows: bundle.events },
    { route: "/timeline", rows: bundle.timeline },
    { route: "/contact", rows: [] },
    // Listed only once they have something to show.
    ...(bundle.media.length ? [{ route: "/content", rows: bundle.media }] : []),
    ...(bundle.blogPosts.length ? [{ route: "/blog", rows: bundle.blogPosts }] : []),
  ]
    .filter((p) => !hidden.has(p.route))
    .map((p) => ({ url: p.route === "/" ? `${baseUrl}/` : `${baseUrl}${p.route}`, lastModified: latest(p.rows) }));

  const projectRoutes = bundle.projects.map((p) => ({
    url: `${baseUrl}/work/${p.slug}`,
    lastModified: new Date(p.updated_at),
  }));

  const eventRoutes = bundle.events.map((e) => ({
    url: `${baseUrl}/events/${e.slug}`,
    lastModified: new Date(e.updated_at),
  }));

  const blogRoutes = bundle.blogPosts.map((b) => ({
    url: `${baseUrl}/blog/${b.slug}`,
    lastModified: new Date(b.updated_at),
  }));

  return [
    ...staticRoutes,
    ...projectRoutes,
    ...eventRoutes,
    ...blogRoutes,
  ];
}
