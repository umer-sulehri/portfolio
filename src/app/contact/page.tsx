import type { Metadata } from "next";
import { pageMeta } from "@/lib/site/seo";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { getSiteContent } from "@/lib/site/site-content";
import { ContactSection } from "@/components/public/ContactSection";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { bundle } = await loadPublicContext();
  return pageMeta(bundle, "/contact", {
    title: "Contact",
    description: "Get in touch for collaborations and inquiries.",
  });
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
