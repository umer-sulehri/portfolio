import type { Metadata } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { pageMeta, personGraph } from "@/lib/site/seo";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { PortfolioHomeRenderer } from "@/components/public/PortfolioHomeRenderer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { bundle } = await loadPublicContext();
  return pageMeta(bundle, "/", {
    title: bundle.profile.seo_title || bundle.profile.full_name,
    description: bundle.profile.seo_description || bundle.profile.short_bio,
  });
}

export default async function HomePage() {
  return (
    <PublicPageShell>
      {({ bundle, cvUrl, email }) => (
        <>
          <JsonLd data={personGraph(bundle, "/")} />
          <PortfolioHomeRenderer bundle={bundle} cvUrl={cvUrl} email={email} />
        </>
      )}
    </PublicPageShell>
  );
}
