import type { Metadata } from "next";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { getSiteContent } from "@/lib/site/site-content";
import { ContactSection } from "@/components/public/ContactSection";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { bundle } = await loadPublicContext();
  const seo = bundle.seoPages.find((s) => s.route_path === "/contact");
  return {
    title: seo?.page_title || "Contact",
    alternates: { canonical: "/contact" },
    description: seo?.meta_description || "Get in touch for collaborations and inquiries.",
  };
}

export default async function ContactPage() {
  return (
    <PublicPageShell>
      {({ bundle }) => (
        <main id="main-content">
          <ContactSection
            profile={bundle.profile}
            site={bundle.site}
            socials={bundle.socials}
            heading={getSiteContent(bundle.profile).pages.contact}
          />
        </main>
      )}
    </PublicPageShell>
  );
}
