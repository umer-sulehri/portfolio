import { getSqliteDb } from "./sqlite-client";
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
} from "./seed-data";

let seededInProcess = false;

function serialize(val: unknown): unknown {
  if (val === undefined) return null;
  if (typeof val === "boolean") return val ? 1 : 0;
  if (val !== null && typeof val === "object") return JSON.stringify(val);
  return val;
}

function insertRow(
  table: string,
  row: Record<string, unknown>,
  now: string
): void {
  const db = getSqliteDb();
  const cols = Object.keys(row);
  const placeholders = cols.map(() => "?").join(", ");
  const values = cols.map((c) => serialize(row[c]));
  const sql = `INSERT OR IGNORE INTO ${table} (${cols.join(", ")}) VALUES (${placeholders})`;
  db.prepare(sql).run(...values);
  void now;
}

export function ensureSeeded(): void {
  if (seededInProcess) return;
  const db = getSqliteDb();
  const now = new Date().toISOString();

  // Check if roles or profile already exist
  const existingProfile = db
    .prepare("SELECT id FROM profiles LIMIT 1")
    .get();
  const existingRoles = db
    .prepare("SELECT id FROM admin_roles LIMIT 1")
    .get();

  if (!existingRoles) {
    for (const role of SEED_ROLES) {
      insertRow(
        "admin_roles",
        { ...role, created_at: now, updated_at: now },
        now
      );
    }
  }

  if (existingProfile) {
    seededInProcess = true;
    return;
  }

  insertRow("profiles", { ...SEED_PROFILE, updated_at: now }, now);
  insertRow("site_settings", { ...SEED_SITE_SETTINGS, updated_at: now }, now);
  insertRow("theme_settings", { ...SEED_THEME_SETTINGS, updated_at: now }, now);

  for (const sec of SEED_SECTIONS) {
    insertRow("section_settings", { ...sec, updated_at: now }, now);
  }
  for (const nav of SEED_NAVIGATION) {
    insertRow(
      "navigation_items",
      { ...nav, created_at: now, updated_at: now },
      now
    );
  }
  for (const soc of SEED_SOCIAL_LINKS) {
    insertRow("social_links", { ...soc, created_at: now, updated_at: now }, now);
  }
  for (const proj of SEED_PROJECTS) {
    insertRow(
      "projects",
      {
        ...proj,
        published_at: proj.status === "published" ? now : null,
        created_at: now,
        updated_at: now,
      },
      now
    );
  }
  for (const exp of SEED_EXPERIENCES) {
    insertRow("experiences", { ...exp, created_at: now, updated_at: now }, now);
  }
  for (const edu of SEED_EDUCATION) {
    insertRow("education", { ...edu, created_at: now, updated_at: now }, now);
  }
  for (const evt of SEED_EVENTS) {
    insertRow("events", { ...evt, created_at: now, updated_at: now }, now);
  }
  for (const cert of SEED_CERTIFICATIONS) {
    insertRow(
      "certifications",
      { ...cert, created_at: now, updated_at: now },
      now
    );
  }
  for (const tl of SEED_TIMELINE) {
    insertRow(
      "timeline_events",
      { ...tl, created_at: now, updated_at: now },
      now
    );
  }
  for (const ach of SEED_ACHIEVEMENTS) {
    insertRow("achievements", { ...ach, created_at: now, updated_at: now }, now);
  }
  for (const cat of SEED_SKILL_CATEGORIES) {
    insertRow(
      "skill_categories",
      { ...cat, created_at: now, updated_at: now },
      now
    );
  }
  for (const sk of SEED_SKILLS) {
    insertRow("skills", { ...sk, created_at: now, updated_at: now }, now);
  }
  for (const alb of SEED_ALBUMS) {
    insertRow("media_albums", { ...alb, created_at: now, updated_at: now }, now);
  }
  for (const post of SEED_BLOG_POSTS) {
    insertRow("blog_posts", { ...post, created_at: now, updated_at: now }, now);
  }
  for (const seo of SEED_SEO_PAGES) {
    insertRow("seo_pages", { ...seo, updated_at: now }, now);
  }

  seededInProcess = true;
}
