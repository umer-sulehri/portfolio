import type { Metadata } from "next";
import type { PublicBundle } from "@/lib/db/repository";
import type { Project } from "@/types/cms";
import { resolveBaseUrl } from "./base-url";
import { publicEmail } from "./helpers";
import { getSiteContent } from "./site-content";

const OG_IMAGE = "/opengraph-image";

export function siteUrl(bundle: PublicBundle): string {
  return resolveBaseUrl(bundle.site.canonical_base_url);
}

/** Adds the searched-for name to a page title, unless the title already carries it. */
export function withName(title: string, name: string): string {
  return title.toLowerCase().includes(name.toLowerCase()) ? title : `${title} | ${name}`;
}

/** One place for a page's search text: the SEO Manager wins, then the defaults given here. */
export function pageMeta(bundle: PublicBundle, path: string, defaults: { title: string; description: string; noIndex?: boolean }): Metadata {
  const row = bundle.seoPages.find((s) => s.route_path === path);
  const { knownAs } = getSiteContent(bundle.profile);
  const title = withName(row?.page_title || defaults.title, knownAs);
  const description = row?.meta_description || defaults.description;
  const url = row?.canonical_url || path;
  const images = [row?.og_image_url || (path === "/" ? bundle.profile.og_image_url : "") || OG_IMAGE];
  const og = { title: row?.og_title || title, description: row?.og_description || description, images };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    ...(row?.no_index || defaults.noIndex ? { robots: { index: false, follow: true } } : {}),
    openGraph: { ...og, url, type: path === "/" || path === "/about" ? "profile" : "website", siteName: knownAs, locale: "en_US" },
    twitter: { card: "summary_large_image", ...og },
  };
}

const personId = (base: string) => `${base}/#person`;

/** Tells search engines who this is, and that the short, full and Urdu names are the same person. */
export function personGraph(bundle: PublicBundle, path: "/" | "/about") {
  const { profile, experiences, education, certifications, skills, socials, projects } = bundle;
  const content = getSiteContent(profile);
  const base = siteUrl(bundle);
  const abs = (u: string) => (u.startsWith("/") ? base + u : u);
  const current = experiences.filter((e) => e.is_current && e.status === "published");
  // Community roles are memberships, not jobs.
  const isCommunity = (e: (typeof current)[number]) => /volunt|communit/i.test(`${e.employment_type} ${e.position}`) || /\bGDG\b/.test(e.organization);
  const orgs = (community: boolean) => [...new Set(current.filter((e) => isCommunity(e) === community).map((e) => e.organization))];
  const venture = projects.find((p) => p.slug === content.ventureSlug && p.status === "published");
  const degree = education.find((e) => e.status === "published");
  const email = publicEmail(bundle);
  const names = [content.knownAs, content.nameUrdu].filter((n) => n && n !== profile.full_name);

  const person = {
    "@type": "Person",
    "@id": personId(base),
    name: profile.full_name,
    alternateName: names,
    jobTitle: profile.headline,
    description: content.pages.who.note || profile.short_bio,
    url: `${base}/`,
    image: abs(profile.profile_image_url || "/images/umer-portrait.png"),
    ...(email ? { email: `mailto:${email}` } : {}),
    address: { "@type": "PostalAddress", addressLocality: "Lahore", addressCountry: "PK" },
    memberOf: orgs(true).map((name) => ({ "@type": "Organization", name })),
    worksFor: orgs(false).map((name) => ({
      "@type": "Organization",
      name,
      ...(venture && name === venture.title && venture.live_url ? { url: venture.live_url } : {}),
    })),
    ...(degree ? { alumniOf: { "@type": "CollegeOrUniversity", name: degree.institution } } : {}),
    hasCredential: certifications
      .filter((c) => c.status === "published")
      .map((c) => ({ "@type": "EducationalOccupationalCredential", name: c.title, recognizedBy: { "@type": "Organization", name: c.issuer } })),
    knowsAbout: skills.filter((s) => s.is_enabled).map((s) => s.name),
    knowsLanguage: ["en", "ur"],
    sameAs: socials.filter((s) => s.is_enabled && /^https?:/.test(s.url)).map((s) => s.url),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${base}/#website`, url: `${base}/`, name: content.knownAs, alternateName: profile.full_name, inLanguage: "en", publisher: { "@id": personId(base) } },
      { "@type": "ProfilePage", "@id": `${base}${path}#page`, url: `${base}${path}`, name: `${content.knownAs}: ${profile.headline}`, isPartOf: { "@id": `${base}/#website` }, mainEntity: { "@id": personId(base) } },
      person,
    ],
  };
}

export function projectGraph(bundle: PublicBundle, project: Project, image: string) {
  const base = siteUrl(bundle);
  const url = `${base}/work/${project.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#project`,
        name: project.title,
        description: project.short_description,
        url,
        ...(image ? { image: image.startsWith("/") ? base + image : image } : {}),
        ...(project.technologies.length ? { keywords: project.technologies.join(", ") } : {}),
        contributor: { "@type": "Person", "@id": personId(base), name: bundle.profile.full_name, url: `${base}/` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: getSiteContent(bundle.profile).knownAs, item: `${base}/` },
          { "@type": "ListItem", position: 2, name: "Projects", item: `${base}/work` },
          { "@type": "ListItem", position: 3, name: project.title, item: url },
        ],
      },
    ],
  };
}
