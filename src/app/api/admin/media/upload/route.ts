import { NextResponse } from "next/server";
import {
  createRecord,
  listRecords,
  logActivity,
} from "@/lib/db/repository";
import {
  getClientIp,
  requireAdminApi,
  verifySameOrigin,
} from "@/lib/auth/session";
import {
  removeMediaAssetAndFile,
  storeUploadedFile,
} from "@/lib/storage/media-storage";
import type { BlogPost, EventItem, MediaAsset, Profile, Project } from "@/types/cms";

export async function GET() {
  const auth = await requireAdminApi("media:manage");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [assets, projects, events, posts, profiles] = await Promise.all([
    listRecords<MediaAsset>("media_assets"),
    listRecords<Project>("projects"),
    listRecords<EventItem>("events"),
    listRecords<BlogPost>("blog_posts"),
    listRecords<Profile>("profiles"),
  ]);

  const usageMap: Record<string, string[]> = {};
  for (const asset of assets) {
    const usedIn: string[] = [];
    const url = asset.public_url;
    if (!url) continue;
    for (const p of projects) {
      if (p.cover_image_url === url || p.demo_video_url === url || p.gallery_urls.includes(url)) {
        usedIn.push(`Project: ${p.title}`);
      }
    }
    for (const e of events) {
      if (e.cover_image_url === url || e.video_url === url || e.gallery_urls.includes(url)) {
        usedIn.push(`Event: ${e.title}`);
      }
    }
    for (const b of posts) {
      if (b.cover_image_url === url) {
        usedIn.push(`Blog: ${b.title}`);
      }
    }
    for (const pr of profiles) {
      if (pr.profile_image_url === url) {
        usedIn.push("Profile Hero Image");
      }
    }
    usageMap[asset.id] = usedIn;
  }

  return NextResponse.json({ items: assets, usageMap });
}

export async function POST(request: Request) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const auth = await requireAdminApi("media:manage");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Invalid multipart form data" }, { status: 400 });
  }

  const files = formData.getAll("files").filter((f): f is File => f instanceof File);
  const singleFile = formData.get("file");
  if (singleFile instanceof File) files.push(singleFile);

  if (files.length === 0) {
    return NextResponse.json({ error: "No files provided" }, { status: 400 });
  }

  const category = String(formData.get("category") || "General");
  const albumId = String(formData.get("albumId") || "");
  const altText = String(formData.get("altText") || "");
  const caption = String(formData.get("caption") || "");
  const status = formData.get("status") === "draft" ? "draft" : "published";

  const uploaded: MediaAsset[] = [];
  const errors: string[] = [];

  for (const file of files) {
    try {
      const asset = await storeUploadedFile({
        file,
        category,
        altText,
        caption,
        status,
        uploadedBy: auth.admin.user.id,
      });
      uploaded.push(asset);

      if (albumId) {
        await createRecord("media_album_items", {
          album_id: albumId,
          media_asset_id: asset.id,
          caption_override: "",
          sort_order: 0,
        });
      }
    } catch (err) {
      errors.push(
        `${file.name}: ${err instanceof Error ? err.message : "Upload failed"}`
      );
    }
  }

  if (uploaded.length > 0) {
    await logActivity({
      userId: auth.admin.user.id,
      userEmail: auth.admin.user.email,
      action: "media_upload",
      entityType: "media_assets",
      entityLabel: `${uploaded.length} file(s)`,
      ipAddress: await getClientIp(),
    });
  }

  if (uploaded.length === 0 && errors.length > 0) {
    return NextResponse.json({ error: errors.join("; ") }, { status: 400 });
  }

  return NextResponse.json({ items: uploaded, errors }, { status: 201 });
}

export async function DELETE(request: Request) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const auth = await requireAdminApi("media:manage");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const removed = await removeMediaAssetAndFile(id);
  if (!removed) {
    return NextResponse.json({ error: "Media asset not found" }, { status: 404 });
  }

  await logActivity({
    userId: auth.admin.user.id,
    userEmail: auth.admin.user.email,
    action: "media_delete",
    entityType: "media_assets",
    entityId: id,
    ipAddress: await getClientIp(),
  });

  return NextResponse.json({ ok: true });
}
