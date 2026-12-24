import type { Metadata } from "next";
import { pageSection } from "@/lib/site/site-content";
import { pageMeta } from "@/lib/site/seo";
import { PublicPageShell, loadPublicContext } from "@/components/public/PublicPageShell";
import { TimelineSection } from "@/components/public/TimelineSection";
import { AchievementsSection } from "@/components/public/AchievementsEducationSection";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { bundle } = await loadPublicContext();
  return pageMeta(bundle, "/timeline", {
    title: "Career timeline",
    description: "Career, education and community milestones.",
  });
}

export default async function TimelinePage() {
  return (
    <PublicPageShell>
      {({ bundle }) => (
        <main id="main-content">
          <TimelineSection
            events={bundle.timeline}
            projects={bundle.projects}
            section={pageSection(bundle, "timeline")}
            showFilter={true}
          />
          <AchievementsSection
            achievements={bundle.achievements}
            section={pageSection(bundle, "achievements")}
          />
        </main>
      )}
    </PublicPageShell>
  );
}
