import crypto from "node:crypto";
import { getSqliteDb } from "./sqlite-client";
import { ensureSeeded } from "./seed-runner";
import { getSupabaseAdminClient, isSupabaseConfigured } from "./supabase-client";
import { TABLE_META, type TableMeta } from "./table-meta";
import type {
  Achievement,
  ActivityLog,
  AdminRole,
  AdminUser,
  BlogPost,
  Certification,
  ContactInquiry,
  Education,
  EventItem,
  Experience,
  MediaAlbum,
  MediaAlbumItem,
  MediaAsset,
  NavigationItem,
  Profile,
  Project,
  ResumeItem,
  SectionSetting,
  SeoPage,
  SiteSettings,
  Skill,
  SkillCategory,
  SocialLink,
  SpeakingEngagement,
  Testimonial,
  ThemeSettings,
  TimelineEvent,
} from "@/types/cms";

function getMeta(table: string): TableMeta {
  const meta = TABLE_META[table];
  if (!meta) {
    throw new Error(`Unsupported table: ${table}`);
  }
  return meta;
}

function assertValidIdentifier(name: string): string {
  if (!/^[a-z_][a-z0-9_]*$/i.test(name)) {
    throw new Error(`Invalid SQL identifier: ${name}`);
  }
  return name;
}

function hydrateRow<T>(table: string, row: Record<string, unknown>): T {
  const meta = getMeta(table);
  const out: Record<string, unknown> = { ...row };

  for (const field of meta.boolFields) {
    if (field in out) {
      out[field] = Boolean(
        out[field] === true || out[field] === 1 || out[field] === "1"
      );
    }
  }

  for (const field of meta.jsonFields) {
    if (field in out) {
      const val = out[field];
      if (typeof val === "string") {
        try {
          out[field] = JSON.parse(val);
        } catch {
          out[field] = val.startsWith("[") ? [] : {};
        }
      } else if (val === null || val === undefined) {
        out[field] = [];
      }
    }
  }

  if (table === "profiles") {
    const pillars = out.positioning_pillars;
    if (Array.isArray(pillars)) {
      out.positioning_pillars = pillars.map((pillar, index) => {
        if (typeof pillar === "string") {
          return {
            key: `pillar-${index + 1}`,
            title: pillar,
            subtitle: `0${index + 1} / PERSPECTIVE`,
            description: "",
            highlights: [],
          };
        }
        if (pillar && typeof pillar === "object") {
          const value = pillar as Record<string, unknown>;
          return {
            ...value,
            key: String(value.key || `pillar-${index + 1}`),
            title: String(value.title || ""),
            subtitle: String(value.subtitle || `0${index + 1}`),
            description: String(value.description || ""),
            highlights: Array.isArray(value.highlights)
              ? value.highlights.map((item) => String(item))
              : typeof value.highlights === "string"
              ? value.highlights.split("\n").filter(Boolean)
              : [],
          };
        }
        return pillar;
      });
    } else {
      out.positioning_pillars = [];
    }

    const blocks = out.about_blocks;
    if (Array.isArray(blocks)) {
      out.about_blocks = blocks.map((block, index) => {
        if (!block || typeof block !== "object") return block;
        const value = block as Record<string, unknown>;
        return {
          ...value,
          id: String(value.id || `about-block-${index + 1}`),
          title: String(value.title || ""),
          subtitle: String(value.subtitle || ""),
          content: String(value.content || value.body || ""),
          isEnabled: value.isEnabled !== false,
        };
      });
    } else {
      out.about_blocks = [];
    }

    if (!out.hero_settings || typeof out.hero_settings !== "object") {
      out.hero_settings = {};
    }
  }

  return out as T;
}

function serializeValueForSqlite(
  table: string,
  key: string,
  value: unknown
): unknown {
  const meta = getMeta(table);
  if (value === undefined) return null;
  if (meta.boolFields.includes(key)) {
    return value ? 1 : 0;
  }
  if (meta.jsonFields.includes(key)) {
    return typeof value === "string" ? value : JSON.stringify(value ?? []);
  }
  if (value !== null && typeof value === "object") {
    return JSON.stringify(value);
  }
  return value;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function listRecords<T>(
  table: string,
  options?: {
    where?: Record<string, unknown>;
    limit?: number;
  }
): Promise<T[]> {
  const meta = getMeta(table);
  const safeTable = assertValidIdentifier(table);

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    let query = sb.from(safeTable).select("*");
    if (options?.where) {
      for (const [k, v] of Object.entries(options.where)) {
        if (v !== undefined) {
          query = query.eq(assertValidIdentifier(k), v);
        }
      }
    }
    const orderParts = meta.defaultOrder.split(",")[0].trim().split(/\s+/);
    query = query.order(orderParts[0], {
      ascending: (orderParts[1] || "ASC").toUpperCase() === "ASC",
    });
    if (options?.limit) {
      query = query.limit(options.limit);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data || []).map((r) => hydrateRow<T>(table, r));
  }

  ensureSeeded();
  const db = getSqliteDb();
  const clauses: string[] = [];
  const params: unknown[] = [];

  if (options?.where) {
    for (const [k, v] of Object.entries(options.where)) {
      if (v !== undefined) {
        const col = assertValidIdentifier(k);
        clauses.push(`${col} = ?`);
        params.push(serializeValueForSqlite(table, col, v));
      }
    }
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const limitSql = options?.limit ? `LIMIT ${Number(options.limit)}` : "";
  const sql = `SELECT * FROM ${safeTable} ${whereSql} ORDER BY ${meta.defaultOrder} ${limitSql}`;
  const rows = db.prepare(sql).all(...params);
  return rows.map((r) => hydrateRow<T>(table, r));
}

export async function getRecordById<T>(
  table: string,
  id: string
): Promise<T | null> {
  const safeTable = assertValidIdentifier(table);
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data, error } = await sb
      .from(safeTable)
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? hydrateRow<T>(table, data) : null;
  }

  ensureSeeded();
  const db = getSqliteDb();
  const row = db
    .prepare(`SELECT * FROM ${safeTable} WHERE id = ? LIMIT 1`)
    .get(id);
  return row ? hydrateRow<T>(table, row) : null;
}

export async function getRecordByField<T>(
  table: string,
  field: string,
  value: unknown
): Promise<T | null> {
  const safeTable = assertValidIdentifier(table);
  const safeField = assertValidIdentifier(field);

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data, error } = await sb
      .from(safeTable)
      .select("*")
      .eq(safeField, value)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? hydrateRow<T>(table, data) : null;
  }

  ensureSeeded();
  const db = getSqliteDb();
  const row = db
    .prepare(`SELECT * FROM ${safeTable} WHERE ${safeField} = ? LIMIT 1`)
    .get(serializeValueForSqlite(table, safeField, value));
  return row ? hydrateRow<T>(table, row) : null;
}

/** Forms send "" for an empty link or date; Postgres only accepts null there. */
function emptyToNull(record: Record<string, unknown>): void {
  for (const [key, value] of Object.entries(record)) {
    if (value === "" && /_(id|at)$/.test(key)) record[key] = null;
  }
}

/** A readable, unique address from whatever names the record. */
function autoSlug(record: Record<string, unknown>): string {
  const base = [record.title, record.name, [record.position, record.organization].filter(Boolean).join(" ")].find(
    (x) => typeof x === "string" && x.trim()
  );
  const id = String(record.id).slice(0, 6);
  const slug = slugify(String(base ?? ""));
  return slug ? `${slug}-${id}` : id;
}

export async function createRecord<T>(
  table: string,
  payload: Record<string, unknown>
): Promise<T> {
  const meta = getMeta(table);
  const safeTable = assertValidIdentifier(table);
  const now = new Date().toISOString();
  const record: Record<string, unknown> = { ...payload };

  if (!record.id) {
    record.id = crypto.randomUUID();
  }
  emptyToNull(record);
  if (meta.hasSlug && !record.slug) record.slug = autoSlug(record);
  if (meta.hasCreatedAt && !record.created_at) {
    record.created_at = now;
  }
  if (meta.hasUpdatedAt) {
    record.updated_at = now;
  }

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data, error } = await sb
      .from(safeTable)
      .insert(record)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    invalidatePublicBundle(table);
    return hydrateRow<T>(table, data);
  }

  ensureSeeded();
  const db = getSqliteDb();
  const cols = Object.keys(record).map(assertValidIdentifier);
  const placeholders = cols.map(() => "?").join(", ");
  const values = cols.map((c) => serializeValueForSqlite(table, c, record[c]));
  db.prepare(
    `INSERT INTO ${safeTable} (${cols.join(", ")}) VALUES (${placeholders})`
  ).run(...values);
  invalidatePublicBundle(table);

  const created = await getRecordById<T>(table, String(record.id));
  if (!created) throw new Error("Failed to fetch created record");
  return created;
}

export async function updateRecord<T>(
  table: string,
  id: string,
  patch: Record<string, unknown>
): Promise<T | null> {
  const meta = getMeta(table);
  const safeTable = assertValidIdentifier(table);
  const updates: Record<string, unknown> = { ...patch };
  delete updates.id;
  delete updates.created_at;
  emptyToNull(updates);
  // A cleared address would break the item's page: keep the one it has.
  if (meta.hasSlug && updates.slug === "") delete updates.slug;

  if (meta.hasUpdatedAt) {
    updates.updated_at = new Date().toISOString();
  }

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data, error } = await sb
      .from(safeTable)
      .update(updates)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    invalidatePublicBundle(table);
    return data ? hydrateRow<T>(table, data) : null;
  }

  ensureSeeded();
  const db = getSqliteDb();
  const cols = Object.keys(updates).map(assertValidIdentifier);
  if (cols.length === 0) return getRecordById<T>(table, id);

  const setClause = cols.map((c) => `${c} = ?`).join(", ");
  const values = cols.map((c) => serializeValueForSqlite(table, c, updates[c]));
  db.prepare(`UPDATE ${safeTable} SET ${setClause} WHERE id = ?`).run(
    ...values,
    id
  );
  invalidatePublicBundle(table);
  return getRecordById<T>(table, id);
}

export async function deleteRecord(table: string, id: string): Promise<boolean> {
  getMeta(table);
  const safeTable = assertValidIdentifier(table);

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { error } = await sb.from(safeTable).delete().eq("id", id);
    if (error) throw new Error(error.message);
    invalidatePublicBundle(table);
    return true;
  }

  ensureSeeded();
  const db = getSqliteDb();
  const res = db.prepare(`DELETE FROM ${safeTable} WHERE id = ?`).run(id);
  invalidatePublicBundle(table);
  return res.changes > 0;
}

export async function reorderRecords(
  table: string,
  orderedIds: string[]
): Promise<void> {
  const meta = getMeta(table);
  if (!meta.hasSortOrder) {
    throw new Error(`Table ${table} does not support ordering.`);
  }
  for (let i = 0; i < orderedIds.length; i++) {
    await updateRecord(table, orderedIds[i], { sort_order: i + 1 });
  }
}

export async function bulkUpdateStatus(
  table: string,
  ids: string[],
  status: string
): Promise<void> {
  const meta = getMeta(table);
  if (!meta.hasStatus) {
    throw new Error(`Table ${table} does not support status transitions.`);
  }
  for (const id of ids) {
    const patch: Record<string, unknown> = { status };
    if (status === "published" && (table === "projects" || table === "blog_posts")) {
      patch.published_at = new Date().toISOString();
    }
    await updateRecord(table, id, patch);
  }
}

export async function bulkDeleteRecords(
  table: string,
  ids: string[]
): Promise<void> {
  for (const id of ids) {
    await deleteRecord(table, id);
  }
}

// ------------------------------------------------------------------------------
// High-level Portfolio Data Loaders
// ------------------------------------------------------------------------------

export async function getSingletonProfile(): Promise<Profile> {
  const rows = await listRecords<Profile>("profiles", { limit: 1 });
  if (!rows[0]) throw new Error("Profile record not initialized.");
  return rows[0];
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const rows = await listRecords<SiteSettings>("site_settings", { limit: 1 });
  if (!rows[0]) throw new Error("Site settings not initialized.");
  return rows[0];
}

export async function getThemeSettings(): Promise<ThemeSettings> {
  const rows = await listRecords<ThemeSettings>("theme_settings", { limit: 1 });
  if (!rows[0]) throw new Error("Theme settings not initialized.");
  return rows[0];
}

export interface PublicBundle {
  profile: Profile;
  site: SiteSettings;
  theme: ThemeSettings;
  sections: SectionSetting[];
  navigation: NavigationItem[];
  socials: SocialLink[];
  projects: Project[];
  experiences: Experience[];
  timeline: TimelineEvent[];
  achievements: Achievement[];
  skillCategories: SkillCategory[];
  skills: Skill[];
  education: Education[];
  certifications: Certification[];
  events: EventItem[];
  speaking: SpeakingEngagement[];
  albums: MediaAlbum[];
  media: MediaAsset[];
  blogPosts: BlogPost[];
  testimonials: Testimonial[];
  resumes: ResumeItem[];
  seoPages: SeoPage[];
}

/**
 * The published bundle takes 20+ queries, so visitors share one copy per server process.
 * After BUNDLE_TTL the old copy is still served while a fresh one loads, and it also covers
 * a failed refresh. Any content write clears it. Draft previews always read live.
 * It hangs off globalThis because pages and API routes are bundled as separate modules.
 */
const BUNDLE_TTL = 60_000;
const PRIVATE_TABLES = new Set(["admin_roles", "admin_users", "admin_sessions", "activity_logs", "contact_inquiries"]);

type BundleCache = {
  version: number;
  value: { bundle: PublicBundle; at: number } | null;
  pending: Promise<PublicBundle> | null;
};
const bundleStore = globalThis as typeof globalThis & { __publicBundle?: BundleCache };
const bundleCache: BundleCache = (bundleStore.__publicBundle ??= { version: 0, value: null, pending: null });

function invalidatePublicBundle(table: string): void {
  if (PRIVATE_TABLES.has(table)) return;
  bundleCache.version++;
  bundleCache.value = null;
  bundleCache.pending = null;
}

function refreshPublicBundle(): Promise<PublicBundle> {
  if (bundleCache.pending) return bundleCache.pending;
  const version = bundleCache.version;
  const pending = queryPortfolioBundle(false)
    .then((bundle) => {
      // A write that landed mid-query makes this copy out of date: use it once, do not keep it.
      if (version === bundleCache.version) bundleCache.value = { bundle, at: Date.now() };
      return bundle;
    })
    .finally(() => {
      if (bundleCache.pending === pending) bundleCache.pending = null;
    });
  bundleCache.pending = pending;
  return pending;
}

/** `live` skips the shared copy: used for the signed-in owner. */
export async function getPublicPortfolioBundle(includeDrafts = false, live = false): Promise<PublicBundle> {
  if (includeDrafts || live) return queryPortfolioBundle(includeDrafts);
  const cached = bundleCache.value;
  if (!cached) return refreshPublicBundle();
  // Serverless copies can sleep for hours: a very old one waits for fresh content instead of showing old text.
  if (Date.now() - cached.at > BUNDLE_TTL * 5) return refreshPublicBundle().catch(() => cached.bundle);
  if (Date.now() - cached.at > BUNDLE_TTL) {
    refreshPublicBundle().catch((err) => console.error("Public content refresh failed, serving the last copy:", err));
  }
  return cached.bundle;
}

async function queryPortfolioBundle(includeDrafts: boolean): Promise<PublicBundle> {
  const statusFilter = includeDrafts ? undefined : { status: "published" };

  const [
    profile,
    site,
    theme,
    sections,
    navigation,
    socials,
    projects,
    experiences,
    timeline,
    achievements,
    skillCategories,
    skills,
    education,
    certifications,
    events,
    speaking,
    albums,
    media,
    blogPosts,
    testimonials,
    resumes,
    seoPages,
  ] = await Promise.all([
    getSingletonProfile(),
    getSiteSettings(),
    getThemeSettings(),
    listRecords<SectionSetting>("section_settings"),
    listRecords<NavigationItem>(
      "navigation_items",
      includeDrafts ? undefined : { where: { is_enabled: true } }
    ),
    listRecords<SocialLink>(
      "social_links",
      includeDrafts ? undefined : { where: { is_enabled: true } }
    ),
    listRecords<Project>("projects", { where: statusFilter }),
    listRecords<Experience>("experiences", { where: statusFilter }),
    listRecords<TimelineEvent>("timeline_events", { where: statusFilter }),
    listRecords<Achievement>("achievements", { where: statusFilter }),
    listRecords<SkillCategory>(
      "skill_categories",
      includeDrafts ? undefined : { where: { is_enabled: true } }
    ),
    listRecords<Skill>(
      "skills",
      includeDrafts ? undefined : { where: { is_enabled: true } }
    ),
    listRecords<Education>("education", { where: statusFilter }),
    listRecords<Certification>("certifications", { where: statusFilter }),
    listRecords<EventItem>("events", { where: statusFilter }),
    listRecords<SpeakingEngagement>("speaking_engagements", {
      where: statusFilter,
    }),
    listRecords<MediaAlbum>("media_albums", { where: statusFilter }),
    listRecords<MediaAsset>("media_assets", { where: statusFilter }),
    listRecords<BlogPost>("blog_posts", { where: statusFilter }),
    listRecords<Testimonial>("testimonials", { where: statusFilter }),
    listRecords<ResumeItem>(
      "resumes",
      includeDrafts
        ? undefined
        : { where: { status: "published", download_enabled: true } }
    ),
    listRecords<SeoPage>("seo_pages"),
  ]);

  return {
    profile,
    site,
    theme,
    sections,
    navigation,
    socials,
    projects: includeDrafts
      ? projects.filter((p) => p.status !== "archived")
      : projects,
    experiences: includeDrafts
      ? experiences.filter((e) => e.status !== "archived")
      : experiences,
    timeline: includeDrafts
      ? timeline.filter((t) => t.status !== "archived")
      : timeline,
    achievements: includeDrafts
      ? achievements.filter((a) => a.status !== "archived")
      : achievements,
    skillCategories,
    skills,
    education,
    certifications,
    events,
    speaking,
    albums,
    media,
    blogPosts,
    testimonials,
    resumes,
    seoPages,
  };
}

export async function getAlbumWithMedia(
  slug: string,
  includeDrafts = false
): Promise<{ album: MediaAlbum; items: MediaAsset[] } | null> {
  const album = await getRecordByField<MediaAlbum>("media_albums", "slug", slug);
  if (!album) return null;
  if (!includeDrafts && album.status !== "published") return null;

  const links = await listRecords<MediaAlbumItem>("media_album_items", {
    where: { album_id: album.id },
  });
  const allMedia = await listRecords<MediaAsset>("media_assets");
  const mediaMap = new Map(allMedia.map((m) => [m.id, m]));
  const items = links
    .map((l) => {
      const asset = mediaMap.get(l.media_asset_id);
      if (!asset) return null;
      if (!includeDrafts && asset.status !== "published") return null;
      return l.caption_override ? { ...asset, caption: l.caption_override } : asset;
    })
    .filter((x): x is MediaAsset => Boolean(x));

  return { album, items };
}

export async function globalSearch(query: string, includeDrafts = false) {
  const q = query.trim().toLowerCase();
  if (!q) {
    return {
      projects: [],
      articles: [],
      achievements: [],
      events: [],
      certifications: [],
      media: [],
    };
  }
  const bundle = await getPublicPortfolioBundle(includeDrafts);
  const match = (fields: Array<string | string[] | undefined>) =>
    fields.some((f) =>
      Array.isArray(f)
        ? f.some((item) => item.toLowerCase().includes(q))
        : (f || "").toLowerCase().includes(q)
    );

  return {
    projects: bundle.projects.filter((p) =>
      match([p.title, p.subtitle, p.category, p.short_description, p.technologies])
    ),
    articles: bundle.blogPosts.filter((b) =>
      match([b.title, b.excerpt, b.category, b.tags])
    ),
    achievements: bundle.achievements.filter((a) =>
      match([a.title, a.description, a.organization, a.category])
    ),
    events: bundle.events.filter((e) =>
      match([e.title, e.organizer, e.role, e.description, e.location, e.theme])
    ),
    certifications: bundle.certifications.filter((c) =>
      match([c.title, c.issuer, c.description])
    ),
    media: bundle.media.filter((m) =>
      match([m.title, m.caption, m.category, m.tags])
    ),
  };
}

export async function getDashboardStats() {
  const [
    projects,
    experiences,
    events,
    speaking,
    achievements,
    certifications,
    media,
    blogPosts,
    inquiries,
    logs,
  ] = await Promise.all([
    listRecords<Project>("projects"),
    listRecords<Experience>("experiences"),
    listRecords<EventItem>("events"),
    listRecords<SpeakingEngagement>("speaking_engagements"),
    listRecords<Achievement>("achievements"),
    listRecords<Certification>("certifications"),
    listRecords<MediaAsset>("media_assets"),
    listRecords<BlogPost>("blog_posts"),
    listRecords<ContactInquiry>("contact_inquiries"),
    listRecords<ActivityLog>("activity_logs", { limit: 15 }),
  ]);

  const registrations = inquiries.filter((i) => i.inquiry_type.startsWith("event:"));
  const messages = inquiries.filter((i) => !i.inquiry_type.startsWith("event:"));
  const publishedProjects = projects.filter((p) => p.status === "published").length;
  const draftProjects = projects.filter((p) => p.status === "draft").length;
  const publishedContent =
    publishedProjects +
    experiences.filter((x) => x.status === "published").length +
    events.filter((x) => x.status === "published").length +
    achievements.filter((x) => x.status === "published").length +
    blogPosts.filter((x) => x.status === "published").length;
  const draftContent =
    draftProjects +
    experiences.filter((x) => x.status === "draft").length +
    events.filter((x) => x.status === "draft").length +
    achievements.filter((x) => x.status === "draft").length +
    blogPosts.filter((x) => x.status === "draft").length;

  return {
    totalProjects: projects.length,
    publishedProjects,
    draftProjects,
    totalExperiences: experiences.length,
    totalEvents: events.length,
    totalSpeaking: speaking.length,
    totalAchievements: achievements.length,
    totalCertifications: certifications.length,
    totalPhotographs: media.filter((m) => m.media_type === "image").length,
    totalVideos: media.filter((m) => m.media_type === "video").length,
    totalMedia: media.length,
    totalBlogPosts: blogPosts.length,
    totalInquiries: messages.length,
    unreadInquiries: messages.filter((i) => !i.is_read).length,
    totalRegistrations: registrations.length,
    pendingRegistrations: registrations.filter((r) => r.status === "new").length,
    publishedContent,
    draftContent,
    recentActivities: logs,
  };
}

export async function logActivity(entry: {
  userId?: string | null;
  userEmail?: string;
  action: string;
  entityType: string;
  entityId?: string;
  entityLabel?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}): Promise<void> {
  try {
    await createRecord("activity_logs", {
      user_id: entry.userId || null,
      user_email: entry.userEmail || "system",
      action: entry.action,
      entity_type: entry.entityType,
      entity_id: entry.entityId || "",
      entity_label: entry.entityLabel || "",
      details: entry.details || {},
      ip_address: entry.ipAddress || "",
    });
  } catch {
    // Non-blocking audit log fallback
  }
}

// ------------------------------------------------------------------------------
// Rate Limiting (Contact & Auth brute-force protection)
// ------------------------------------------------------------------------------

export async function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMinutes: number
): Promise<{ allowed: boolean; remaining: number }> {
  const now = Date.now();
  const windowMs = windowMinutes * 60 * 1000;

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data } = await sb
      .from("rate_limits")
      .select("*")
      .eq("key", key)
      .maybeSingle();

    if (!data || now - new Date(data.window_start).getTime() > windowMs) {
      await sb.from("rate_limits").upsert({
        key,
        count: 1,
        window_start: new Date(now).toISOString(),
      });
      return { allowed: true, remaining: maxRequests - 1 };
    }
    if (data.count >= maxRequests) {
      return { allowed: false, remaining: 0 };
    }
    await sb
      .from("rate_limits")
      .update({ count: data.count + 1 })
      .eq("key", key);
    return { allowed: true, remaining: maxRequests - (data.count + 1) };
  }

  ensureSeeded();
  const db = getSqliteDb();
  const row = db
    .prepare("SELECT key, count, window_start FROM rate_limits WHERE key = ?")
    .get(key) as { key: string; count: number; window_start: string } | undefined;

  if (!row || now - new Date(row.window_start).getTime() > windowMs) {
    db.prepare(
      "INSERT OR REPLACE INTO rate_limits (key, count, window_start) VALUES (?, ?, ?)"
    ).run(key, 1, new Date(now).toISOString());
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (row.count >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }

  db.prepare("UPDATE rate_limits SET count = ? WHERE key = ?").run(
    row.count + 1,
    key
  );
  return { allowed: true, remaining: maxRequests - (row.count + 1) };
}

// ------------------------------------------------------------------------------
// Admin Users & Backup Helpers
// ------------------------------------------------------------------------------

export async function getAdminUserCount(): Promise<number> {
  const users = await listRecords<AdminUser>("admin_users");
  return users.length;
}

export async function getAdminUserWithRoleByEmail(email: string): Promise<{
  user: AdminUser & { password_hash: string };
  role: AdminRole;
} | null> {
  const user = await getRecordByField<AdminUser & { password_hash: string }>(
    "admin_users",
    "email",
    email.toLowerCase().trim()
  );
  if (!user) return null;
  const role = await getRecordById<AdminRole>("admin_roles", user.role_id);
  if (!role) return null;
  return { user, role };
}

const BACKUP_TABLES = [
  "profiles",
  "site_settings",
  "theme_settings",
  "section_settings",
  "navigation_items",
  "social_links",
  "projects",
  "experiences",
  "education",
  "events",
  "certifications",
  "timeline_events",
  "achievements",
  "skill_categories",
  "skills",
  "speaking_engagements",
  "media_albums",
  "media_assets",
  "media_album_items",
  "blog_posts",
  "testimonials",
  "resumes",
  "contact_inquiries",
  "seo_pages",
] as const;

export async function exportDatabaseBackup(): Promise<Record<string, unknown>> {
  const tables: Record<string, unknown[]> = {};
  for (const t of BACKUP_TABLES) {
    tables[t] = await listRecords(t);
  }
  return {
    version: "1.0.0",
    exportedAt: new Date().toISOString(),
    tables,
  };
}

export async function restoreDatabaseBackup(
  payload: Record<string, unknown>
): Promise<{ restoredTables: number; restoredRecords: number }> {
  const tablesData = payload.tables as Record<string, unknown[]> | undefined;
  if (!tablesData || typeof tablesData !== "object") {
    throw new Error("Invalid backup payload: missing tables object.");
  }

  let restoredTables = 0;
  let restoredRecords = 0;

  for (const table of BACKUP_TABLES) {
    const rows = tablesData[table];
    if (!Array.isArray(rows)) continue;
    restoredTables++;

    const existing = await listRecords<{ id: string }>(table);
    const existingIds = new Set(existing.map((r) => r.id));

    for (const row of rows) {
      if (!row || typeof row !== "object") continue;
      const rec = row as Record<string, unknown>;
      const id = typeof rec.id === "string" ? rec.id : "";
      if (id && existingIds.has(id)) {
        await updateRecord(table, id, rec);
      } else {
        await createRecord(table, rec);
      }
      restoredRecords++;
    }
  }

  return { restoredTables, restoredRecords };
}
