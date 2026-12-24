import type { Metadata } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { pageMeta, personGraph } from "@/lib/site/seo";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { AboutView } from "@/components/site/AboutView";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { bundle } = await loadPublicContext();
  return pageMeta(bundle, "/about", {
    title: "About Umer Sulehri",
    description: bundle.profile.about_intro,
  });
}

export default async function AboutPage() {
  return (
    <PublicPageShell>
      {({ bundle }) => (
        <>
          <JsonLd data={personGraph(bundle, "/about")} />
          <AboutView bundle={bundle} />
        </>
      )}
    </PublicPageShell>
  );
}
