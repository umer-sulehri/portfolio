import type { Metadata } from "next";
import { pageSection } from "@/lib/site/site-content";
import { PublicPageShell } from "@/components/public/PublicPageShell";
import { TimelineSection } from "@/components/public/TimelineSection";
import { AchievementsSection } from "@/components/public/AchievementsEducationSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Journey & Timeline",
  description:
    "Career journey, education, engineering progression, entrepreneurship, and community milestones.",
};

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
