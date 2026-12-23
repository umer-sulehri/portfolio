import { ensureSeeded } from "../src/lib/db/seed-runner";
import { isSupabaseConfigured, getSupabaseAdminClient } from "../src/lib/db/supabase-client";
import {
  SEED_ACHIEVEMENTS,
  SEED_ALBUMS,
  SEED_BLOG_POSTS,
  SEED_CERTIFICATIONS,
  SEED_EDUCATION,
  SEED_EVENTS,
  SEED_EXPERIENCES,
  SEED_NAVIGATION,
  SEED_PROFILE,
  SEED_PROJECTS,
  SEED_ROLES,
  SEED_SECTIONS,
  SEED_SEO_PAGES,
  SEED_SITE_SETTINGS,
  SEED_SKILLS,
  SEED_SKILL_CATEGORIES,
  SEED_SOCIAL_LINKS,
  SEED_THEME_SETTINGS,
  SEED_TIMELINE,
} from "../src/lib/db/seed-data";

async function main() {
  if (isSupabaseConfigured()) {
    console.log("Seeding Supabase PostgreSQL database...");
    const sb = getSupabaseAdminClient();
    const now = new Date().toISOString();

    await sb.from("admin_roles").upsert(SEED_ROLES, { onConflict: "slug" });
    await sb.from("profiles").upsert({ ...SEED_PROFILE, updated_at: now });
    await sb.from("site_settings").upsert({ ...SEED_SITE_SETTINGS, updated_at: now });
    await sb.from("theme_settings").upsert({ ...SEED_THEME_SETTINGS, updated_at: now });
    await sb.from("section_settings").upsert(SEED_SECTIONS, { onConflict: "section_key" });
    await sb.from("navigation_items").upsert(SEED_NAVIGATION);
    await sb.from("social_links").upsert(SEED_SOCIAL_LINKS);
    await sb.from("projects").upsert(
      SEED_PROJECTS.map((p) => ({
        ...p,
        published_at: p.status === "published" ? now : null,
      })),
      { onConflict: "slug" }
    );
    await sb.from("experiences").upsert(SEED_EXPERIENCES, { onConflict: "slug" });
    await sb.from("education").upsert(SEED_EDUCATION);
    await sb.from("events").upsert(SEED_EVENTS, { onConflict: "slug" });
    await sb.from("certifications").upsert(SEED_CERTIFICATIONS, { onConflict: "slug" });
    await sb.from("timeline_events").upsert(SEED_TIMELINE, { onConflict: "slug" });
    await sb.from("achievements").upsert(SEED_ACHIEVEMENTS, { onConflict: "slug" });
    await sb.from("skill_categories").upsert(SEED_SKILL_CATEGORIES, { onConflict: "slug" });
    await sb.from("skills").upsert(SEED_SKILLS, { onConflict: "slug" });
    await sb.from("media_albums").upsert(SEED_ALBUMS, { onConflict: "slug" });
    await sb.from("blog_posts").upsert(SEED_BLOG_POSTS, { onConflict: "slug" });
    await sb.from("seo_pages").upsert(SEED_SEO_PAGES, { onConflict: "route_path" });

    console.log("Supabase seed complete.");
    return;
  }

  ensureSeeded();
  console.log("Local SQLite database seeded successfully.");
}

main().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
