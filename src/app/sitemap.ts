import { resolveBaseUrl } from "@/lib/site/base-url";
import type { MetadataRoute } from "next";
import { getPublicPortfolioBundle } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const bundle = await getPublicPortfolioBundle(false);
  const baseUrl = resolveBaseUrl(bundle.site.canonical_base_url);

  const staticRoutes = [
    "",
    "/work",
    "/about",
    "/timeline",
    "/events",
    "/content",
    "/blog",
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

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

  const albumRoutes = bundle.albums.map((a) => ({
    url: `${baseUrl}/content/albums/${a.slug}`,
    lastModified: new Date(a.updated_at),
  }));

  return [
    ...staticRoutes,
    ...projectRoutes,
    ...eventRoutes,
    ...blogRoutes,
    ...albumRoutes,
  ];
}
