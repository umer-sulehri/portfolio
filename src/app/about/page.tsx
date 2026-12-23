import type { Metadata } from "next";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { AboutView } from "@/components/site/AboutView";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { bundle } = await loadPublicContext();
  const seo = bundle.seoPages.find((s) => s.route_path === "/about");
  return {
    title: seo?.page_title ? { absolute: seo.page_title } : "About",
    alternates: { canonical: "/about" },
    description: seo?.meta_description || bundle.profile.about_intro,
  };
}

export default async function AboutPage() {
  return (
    <PublicPageShell>
      {({ bundle }) => <AboutView bundle={bundle} />}
    </PublicPageShell>
  );
}
