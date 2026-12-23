import { resolveBaseUrl } from "@/lib/site/base-url";
import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const site = await getSiteSettings().catch(() => null);
  const baseUrl = resolveBaseUrl(site?.canonical_base_url);

  if (site && !site.robots_index) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/admin"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
