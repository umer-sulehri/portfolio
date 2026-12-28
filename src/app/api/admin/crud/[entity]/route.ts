import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  bulkDeleteRecords,
  bulkUpdateStatus,
  createRecord,
  deleteRecord,
  getRecordById,
  getSingletonProfile,
  listRecords,
  logActivity,
  reorderRecords,
  updateRecord,
} from "@/lib/db/repository";
import { hashPassword } from "@/lib/auth/crypto";
import {
  getClientIp,
  hasPermission,
  requireAdminApi,
  verifySameOrigin,
} from "@/lib/auth/session";
import { sanitizePlainText, sanitizeUrl } from "@/lib/validation/schemas";
import { listContactMessages, saveEventExtras } from "@/lib/db/registrations";
import { EXTRA_FIELDS, dayOf, eventExtras, normalizeExtras, parseStat, type EventExtras } from "@/lib/site/events";
import type { Permission, Profile } from "@/types/cms";

const ENTITY_PERMISSIONS: Record<string, Permission> = {
  profiles: "profile:manage",
  site_settings: "settings:manage",
  theme_settings: "theme:manage",
  section_settings: "sections:manage",
  navigation_items: "navigation:manage",
  social_links: "profile:manage",
  projects: "projects:manage",
  experiences: "experiences:manage",
  timeline_events: "timeline:manage",
  achievements: "achievements:manage",
  skill_categories: "skills:manage",
  skills: "skills:manage",
  education: "education:manage",
  certifications: "certifications:manage",
  events: "events:manage",
  speaking_engagements: "speaking:manage",
  media_albums: "albums:manage",
  media_assets: "media:manage",
  media_album_items: "albums:manage",
  blog_posts: "blog:manage",
  testimonials: "testimonials:manage",
  resumes: "resumes:manage",
  contact_inquiries: "inquiries:manage",
  seo_pages: "seo:manage",
  admin_roles: "roles:manage",
  admin_users: "users:manage",
  activity_logs: "logs:view",
};

const URL_FIELDS = new Set([
  "live_url",
  "github_url",
  "cover_image_url",
  "demo_video_url",
  "og_image_url",
  "organization_logo_url",
  "organization_url",
  "institution_logo_url",
  "supporting_doc_url",
  "credential_url",
  "certificate_image_url",
  "certificate_pdf_url",
  "event_url",
  "registration_url",
  "linkedin_post_url",
  "logo_url",
  "video_url",
  "certificate_url",
  "slides_url",
  "attendance_proof_url",
  "verification_url",
  "image_url",
  "profile_image_url",
  "linkedin_url",
  "portfolio_url",
  "logo_image_url",
  "favicon_url",
  "seo_default_og_image",
  "canonical_base_url",
  "canonical_url",
  "href",
  "url",
  "file_url",
  "source_url",
  "author_avatar_url",
  "public_url",
  "thumbnail_url",
  "embed_url",
]);

function sanitizePayload(
  entity: string,
  raw: Record<string, unknown>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (key === "password_hash") continue;
    if (typeof val === "string") {
      if (URL_FIELDS.has(key)) {
        out[key] = sanitizeUrl(val);
      } else if (key === "password") {
        out[key] = val;
      } else {
        out[key] = sanitizePlainText(val);
      }
    } else {
      out[key] = val;
    }
  }
  if (entity === "admin_users" && typeof out.email === "string") {
    out.email = out.email.toLowerCase().trim();
  }
  return out;
}

function stripSensitive(
  entity: string,
  record: Record<string, unknown>
): Record<string, unknown> {
  if (entity === "admin_users") {
    const copy = { ...record };
    delete copy.password_hash;
    return copy;
  }
  return record;
}

type Row = Record<string, unknown>;

/** Seats, registration and numbers are kept apart from the events table: show them as part of the event. */
function withExtras(profile: Profile, row: Row): Row {
  const x = eventExtras(profile, String(row.id));
  return { ...row, registration_open: x.registration, registration_closes: x.closesOn, capacity: x.capacity, stats: x.stats.map((s) => `${s.label}: ${s.value}`) };
}

/** Takes those fields out of the form data. Returns null when the request does not touch them. */
function takeExtras(row: Row): EventExtras | null {
  if (!EXTRA_FIELDS.some((k) => k in row)) return null;
  const lines = Array.isArray(row.stats) ? row.stats.map(String).filter((l) => l.trim()) : [];
  const stats = lines.map((line) => {
    const stat = parseStat(line);
    if (!stat) throw new Error(`Write each number as "Attendees: 120". This line was not understood: ${line}`);
    return stat;
  });
  if (stats.length > 8) throw new Error("Please keep it to 8 numbers per event.");
  if (row.registration_closes && !dayOf(row.registration_closes)) throw new Error("The last day to register must be a date.");
  const extras = normalizeExtras({ registration: row.registration_open === true, closesOn: row.registration_closes, capacity: Number(row.capacity) || 0, stats });
  for (const k of EXTRA_FIELDS) delete row[k];
  return extras;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ entity: string }> }
) {
  const { entity } = await context.params;
  const requiredPerm = ENTITY_PERMISSIONS[entity];
  if (!requiredPerm) {
    return NextResponse.json({ error: "Unknown entity" }, { status: 404 });
  }

  const auth = await requireAdminApi(requiredPerm);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  // Event registrations share this table but have their own screen.
  if (entity === "contact_inquiries") return NextResponse.json({ items: await listContactMessages() });

  const rows = await listRecords<Row>(entity);
  if (entity === "events") {
    const profile = await getSingletonProfile();
    return NextResponse.json({ items: rows.map((r) => withExtras(profile, r)) });
  }
  return NextResponse.json({
    items: rows.map((r) => stripSensitive(entity, r)),
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ entity: string }> }
) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const { entity } = await context.params;
  const requiredPerm = ENTITY_PERMISSIONS[entity];
  if (!requiredPerm) {
    return NextResponse.json({ error: "Unknown entity" }, { status: 404 });
  }

  const auth = await requireAdminApi(requiredPerm);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (entity === "activity_logs") {
    return NextResponse.json(
      { error: "Activity logs are append-only." },
      { status: 405 }
    );
  }

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  // Handle batch actions
  if (body.action === "reorder" && Array.isArray(body.orderedIds)) {
    await reorderRecords(entity, body.orderedIds as string[]);
    await logActivity({
      userId: auth.admin.user.id,
      userEmail: auth.admin.user.email,
      action: "reorder",
      entityType: entity,
      entityLabel: `${body.orderedIds.length} items`,
      ipAddress: await getClientIp(),
    });
    return NextResponse.json({ ok: true });
  }

  if (
    body.action === "bulk_status" &&
    Array.isArray(body.ids) &&
    typeof body.status === "string"
  ) {
    if (body.status === "published" && !hasPermission(auth.admin, "publish:content")) {
      return NextResponse.json(
        { error: "Missing permission to publish content." },
        { status: 403 }
      );
    }
    await bulkUpdateStatus(entity, body.ids as string[], body.status);
    await logActivity({
      userId: auth.admin.user.id,
      userEmail: auth.admin.user.email,
      action: `bulk_${body.status}`,
      entityType: entity,
      entityLabel: `${body.ids.length} items`,
      ipAddress: await getClientIp(),
    });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "bulk_delete" && Array.isArray(body.ids)) {
    await bulkDeleteRecords(entity, body.ids as string[]);
    if (entity === "events") for (const id of body.ids as string[]) await saveEventExtras(id, null);
    await logActivity({
      userId: auth.admin.user.id,
      userEmail: auth.admin.user.email,
      action: "bulk_delete",
      entityType: entity,
      entityLabel: `${body.ids.length} items`,
      ipAddress: await getClientIp(),
    });
    return NextResponse.json({ ok: true });
  }

  const clean = sanitizePayload(entity, body);

  if (clean.status === "published" && !hasPermission(auth.admin, "publish:content")) {
    clean.status = "draft";
  }

  if (entity === "admin_users") {
    const pw = typeof clean.password === "string" ? clean.password : "";
    if (pw.length < 10) {
      return NextResponse.json(
        { error: "Admin password must be at least 10 characters." },
        { status: 400 }
      );
    }
    clean.password_hash = hashPassword(pw);
    delete clean.password;
  }

  if (entity === "resumes" && clean.is_active === true) {
    const allResumes = await listRecords<{ id: string }>("resumes");
    for (const r of allResumes) {
      await updateRecord("resumes", r.id, { is_active: false });
    }
  }

  if (
    (entity === "projects" || entity === "blog_posts") &&
    clean.status === "published" &&
    !clean.published_at
  ) {
    clean.published_at = new Date().toISOString();
  }

  try {
    const extras = entity === "events" ? takeExtras(clean) : null;
    const created = await createRecord<Record<string, unknown>>(entity, {
      id: crypto.randomUUID(),
      ...clean,
    });
    if (extras) await saveEventExtras(String(created.id), extras);
    await logActivity({
      userId: auth.admin.user.id,
      userEmail: auth.admin.user.email,
      action: "create",
      entityType: entity,
      entityId: String(created.id || ""),
      entityLabel: String(
        created.title || created.name || created.full_name || created.email || created.label || created.id
      ),
      ipAddress: await getClientIp(),
    });
    return NextResponse.json(
      { item: stripSensitive(entity, created) },
      { status: 201 }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create record";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ entity: string }> }
) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const { entity } = await context.params;
  const requiredPerm = ENTITY_PERMISSIONS[entity];
  if (!requiredPerm) {
    return NextResponse.json({ error: "Unknown entity" }, { status: 404 });
  }

  const auth = await requireAdminApi(requiredPerm);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body || typeof body.id !== "string") {
    return NextResponse.json(
      { error: "Record id is required" },
      { status: 400 }
    );
  }

  const id = body.id;
  const rawPatch = { ...body };
  delete rawPatch.id;

  const clean = sanitizePayload(entity, rawPatch);

  if (clean.status === "published" && !hasPermission(auth.admin, "publish:content")) {
    return NextResponse.json(
      { error: "Missing permission to publish content." },
      { status: 403 }
    );
  }

  if (entity === "admin_users") {
    if (typeof clean.password === "string" && clean.password.length > 0) {
      if (clean.password.length < 10) {
        return NextResponse.json(
          { error: "Password must be at least 10 characters." },
          { status: 400 }
        );
      }
      clean.password_hash = hashPassword(clean.password);
    }
    delete clean.password;
  }

  if (entity === "resumes" && clean.is_active === true) {
    const allResumes = await listRecords<{ id: string }>("resumes");
    for (const r of allResumes) {
      if (r.id !== id) {
        await updateRecord("resumes", r.id, { is_active: false });
      }
    }
  }

  // Site content and event numbers are saved on their own screens: an older copy in the profile form must not overwrite them.
  if (entity === "profiles" && clean.hero_settings && typeof clean.hero_settings === "object") {
    const existing = await getRecordById<{ hero_settings?: { site?: unknown; events?: unknown } }>(entity, id);
    const next = { ...(clean.hero_settings as Record<string, unknown>) };
    for (const key of ["site", "events"] as const) {
      delete next[key];
      if (existing?.hero_settings?.[key]) next[key] = existing.hero_settings[key];
    }
    clean.hero_settings = next;
  }

  if (
    (entity === "projects" || entity === "blog_posts") &&
    clean.status === "published"
  ) {
    const existing = await getRecordById<{ published_at?: string | null }>(
      entity,
      id
    );
    if (existing && !existing.published_at) {
      clean.published_at = new Date().toISOString();
    }
  }

  try {
    const extras = entity === "events" ? takeExtras(clean) : null;
    const updated = await updateRecord<Record<string, unknown>>(entity, id, clean);
    if (!updated) {
      return NextResponse.json({ error: "Record not found" }, { status: 404 });
    }
    if (extras) await saveEventExtras(id, extras);
    await logActivity({
      userId: auth.admin.user.id,
      userEmail: auth.admin.user.email,
      action: "update",
      entityType: entity,
      entityId: id,
      entityLabel: String(
        updated.title || updated.name || updated.full_name || updated.email || updated.section_key || id
      ),
      ipAddress: await getClientIp(),
    });
    return NextResponse.json({ item: stripSensitive(entity, updated) });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update record";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ entity: string }> }
) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const { entity } = await context.params;
  const requiredPerm = ENTITY_PERMISSIONS[entity];
  if (!requiredPerm) {
    return NextResponse.json({ error: "Unknown entity" }, { status: 404 });
  }

  const auth = await requireAdminApi(requiredPerm);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id query parameter required" }, { status: 400 });
  }

  if (entity === "admin_users" && id === auth.admin.user.id) {
    return NextResponse.json(
      { error: "Cannot delete your own active admin account." },
      { status: 400 }
    );
  }

  const deleted = await deleteRecord(entity, id);
  if (!deleted) {
    return NextResponse.json({ error: "Record not found" }, { status: 404 });
  }
  if (entity === "events") await saveEventExtras(id, null);

  await logActivity({
    userId: auth.admin.user.id,
    userEmail: auth.admin.user.email,
    action: "delete",
    entityType: entity,
    entityId: id,
    ipAddress: await getClientIp(),
  });

  return NextResponse.json({ ok: true });
}
