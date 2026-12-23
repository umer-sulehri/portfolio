import type { Metadata } from "next";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { PortfolioHomeRenderer } from "@/components/public/PortfolioHomeRenderer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { bundle } = await loadPublicContext();
  const seo = bundle.seoPages.find((s) => s.route_path === "/");
  return {
    title: { absolute: seo?.page_title || bundle.profile.seo_title || bundle.profile.full_name },
    description:
      seo?.meta_description ||
      bundle.profile.seo_description ||
      bundle.profile.short_bio,
    alternates: { canonical: "/" },
    openGraph: {
      title: seo?.og_title || bundle.profile.full_name,
      description: seo?.og_description || bundle.profile.short_bio,
      images: seo?.og_image_url
        ? [seo.og_image_url]
        : bundle.profile.og_image_url
        ? [bundle.profile.og_image_url]
        : ["/opengraph-image"],
    },
  };
}

export default async function HomePage() {
  return (
    <PublicPageShell>
      {({ bundle, cvUrl, email }) => {
        const current = bundle.experiences.find((e) => e.is_current && e.status === "published");
        const degree = bundle.education.find((e) => e.status === "published");
        const jsonLd = {
          "@context": "https://schema.org",
          "@type": "Person",
          name: bundle.profile.full_name,
          jobTitle: bundle.profile.headline,
          description: bundle.profile.short_bio,
          url: bundle.site.canonical_base_url || undefined,
          image: bundle.profile.profile_image_url || undefined,
          email: email ? `mailto:${email}` : undefined,
          address: { "@type": "PostalAddress", addressLocality: "Lahore", addressCountry: "PK" },
          worksFor: current ? { "@type": "Organization", name: current.organization } : undefined,
          alumniOf: degree ? { "@type": "CollegeOrUniversity", name: degree.institution } : undefined,
          knowsAbout: [
            "Technical project management",
            "Full-stack development",
            ...bundle.skills.filter((s) => s.is_enabled && s.proficiency_label === "Strong").map((s) => s.name),
          ],
          sameAs: bundle.socials.filter((s) => s.is_enabled).map((s) => s.url),
        };
        return (
          <>
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
            />
            <PortfolioHomeRenderer bundle={bundle} cvUrl={cvUrl} email={email} />
          </>
        );
      }}
    </PublicPageShell>
  );
}
