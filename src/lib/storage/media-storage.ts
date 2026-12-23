import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRecord, deleteRecord, getRecordById } from "@/lib/db/repository";
import { getSupabaseAdminClient, isSupabaseConfigured } from "@/lib/db/supabase-client";
import type { MediaAsset } from "@/types/cms";

const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const ALLOWED_VIDEO_MIMES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

const ALLOWED_DOC_MIMES = new Set(["application/pdf"]);

function verifyMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "image/gif") {
    return buffer.subarray(0, 3).toString("ascii") === "GIF";
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "image/avif") {
    return buffer.subarray(4, 8).toString("ascii") === "ftyp";
  }
  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 4).toString("ascii") === "%PDF";
  }
  if (mimeType === "video/mp4" || mimeType === "video/quicktime") {
    return buffer.subarray(4, 8).toString("ascii") === "ftyp";
  }
  if (mimeType === "video/webm") {
    return (
      buffer[0] === 0x1a &&
      buffer[1] === 0x45 &&
      buffer[2] === 0xdf &&
      buffer[3] === 0xa3
    );
  }
  return false;
}

function getSafeExtension(mimeType: string): string {
  const map: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/avif": "avif",
    "video/mp4": "mp4",
    "video/webm": "webm",
    "video/quicktime": "mov",
    "application/pdf": "pdf",
  };
  return map[mimeType] || "bin";
}

export function classifyMimeType(
  mimeType: string
): "image" | "video" | "document" | null {
  if (ALLOWED_IMAGE_MIMES.has(mimeType)) return "image";
  if (ALLOWED_VIDEO_MIMES.has(mimeType)) return "video";
  if (ALLOWED_DOC_MIMES.has(mimeType)) return "document";
  return null;
}

export function getMaxSizeBytes(mediaType: "image" | "video" | "document"): number {
  const imgMb = Number(process.env.MAX_IMAGE_UPLOAD_MB || 10);
  const vidMb = Number(process.env.MAX_VIDEO_UPLOAD_MB || 100);
  const docMb = Number(process.env.MAX_DOCUMENT_UPLOAD_MB || 15);
  if (mediaType === "image") return imgMb * 1024 * 1024;
  if (mediaType === "video") return vidMb * 1024 * 1024;
  return docMb * 1024 * 1024;
}

export async function storeUploadedFile(params: {
  file: File;
  title?: string;
  category?: string;
  altText?: string;
  caption?: string;
  uploadedBy?: string;
  status?: "draft" | "published";
}): Promise<MediaAsset> {
  const { file } = params;
  const mediaType = classifyMimeType(file.type);
  if (!mediaType) {
    throw new Error(
      `Unsupported file type '${file.type}'. Allowed: JPEG, PNG, WebP, GIF, AVIF, MP4, WebM, MOV, PDF.`
    );
  }

  const maxBytes = getMaxSizeBytes(mediaType);
  if (file.size <= 0 || file.size > maxBytes) {
    throw new Error(
      `File size exceeds allowed limit (${Math.round(maxBytes / (1024 * 1024))} MB).`
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (!verifyMagicBytes(buffer, file.type)) {
    throw new Error(
      "File content signature does not match its declared MIME type."
    );
  }

  const ext = getSafeExtension(file.type);
  const baseSafe = file.name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .slice(0, 48);
  const uniqueName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${baseSafe || "asset"}.${ext}`;
  const folder = mediaType === "image" ? "images" : mediaType === "video" ? "videos" : "documents";
  const storagePath = `${folder}/${uniqueName}`;

  let publicUrl = "";

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "portfolio-media";
    const { error } = await sb.storage.from(bucket).upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });
    if (error) throw new Error(`Storage upload failed: ${error.message}`);
    const { data: urlData } = sb.storage.from(bucket).getPublicUrl(storagePath);
    publicUrl = urlData.publicUrl;
  } else {
    const diskPath = path.join(process.cwd(), "public", "uploads", storagePath);
    const dir = path.dirname(diskPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(diskPath, buffer);
    publicUrl = `/uploads/${storagePath}`;
  }

  const asset = await createRecord<MediaAsset>("media_assets", {
    title: params.title?.trim() || file.name.replace(/\.[^.]+$/, ""),
    file_name: file.name,
    storage_path: storagePath,
    public_url: publicUrl,
    thumbnail_url: mediaType === "image" ? publicUrl : "",
    media_type: mediaType,
    source_type: "upload",
    embed_url: "",
    mime_type: file.type,
    file_size_bytes: file.size,
    alt_text: params.altText?.trim() || "",
    caption: params.caption?.trim() || "",
    description: "",
    category: params.category?.trim() || "General",
    tags: [],
    year: String(new Date().getFullYear()),
    is_featured: false,
    status: params.status || "published",
    sort_order: 0,
    uploaded_by: params.uploadedBy || null,
  });

  return asset;
}

export async function removeMediaAssetAndFile(id: string): Promise<boolean> {
  const asset = await getRecordById<MediaAsset>("media_assets", id);
  if (!asset) return false;

  if (asset.source_type === "upload" && asset.storage_path) {
    if (isSupabaseConfigured()) {
      const sb = getSupabaseAdminClient();
      const bucket = process.env.SUPABASE_STORAGE_BUCKET || "portfolio-media";
      await sb.storage.from(bucket).remove([asset.storage_path]);
    } else {
      const diskPath = path.join(
        process.cwd(),
        "public",
        "uploads",
        asset.storage_path
      );
      if (fs.existsSync(diskPath)) {
        fs.unlinkSync(diskPath);
      }
    }
  }

  return deleteRecord("media_assets", id);
}
