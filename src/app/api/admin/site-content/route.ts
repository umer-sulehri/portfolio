import { NextResponse } from "next/server";
import { getClientIp, requireAdminApi, verifySameOrigin } from "@/lib/auth/session";
import { getSingletonProfile, listRecords, logActivity, updateRecord } from "@/lib/db/repository";
import { getSiteContent, normalizeSiteContent } from "@/lib/site/site-content";
import type { Experience, Profile, Project } from "@/types/cms";

export async function GET() {
  const auth = await requireAdminApi("sections:manage");
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const [profile, projects, experiences] = await Promise.all([
    getSingletonProfile(),
    listRecords<Project>("projects"),
    listRecords<Experience>("experiences"),
  ]);
  return NextResponse.json({
    content: getSiteContent(profile),
    projects: projects.map((p) => ({ slug: p.slug, title: p.title, published: p.status === "published" })),
    organizations: [...new Set(experiences.map((e) => e.organization))],
  });
}

export async function PUT(request: Request) {
  if (!(await verifySameOrigin(request))) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const auth = await requireAdminApi("sections:manage");
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid content" }, { status: 400 });
  }

  try {
    const content = normalizeSiteContent(body);
    const profile = await getSingletonProfile();
    await updateRecord<Profile>("profiles", profile.id, { hero_settings: { ...profile.hero_settings, site: content } });
    await logActivity({
      userId: auth.admin.user.id,
      userEmail: auth.admin.user.email,
      action: "update",
      entityType: "site_content",
      entityLabel: "Homepage & Site",
      ipAddress: await getClientIp(),
    });
    return NextResponse.json({ content });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Could not save" }, { status: 500 });
  }
}
