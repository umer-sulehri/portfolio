import type { MediaAsset } from "@/types/cms";

/** The live host rejects request bodies over about 4.5 MB, so photos are shrunk in the browser first. */
const MAX_BYTES = 4 * 1024 * 1024;
const MAX_EDGE = 2400;

async function shrink(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= 1_500_000) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  // WebP keeps transparency. Browsers that cannot write it return PNG, which is still a valid upload.
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", 0.86));
  if (!blob || blob.size >= file.size) return file;
  const ext = blob.type.split("/")[1];
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + "." + ext, { type: blob.type });
}

/** Uploads one file at a time, so several photos never add up to a request that is too large. */
export async function uploadMedia(files: File[], fields: Record<string, string> = {}): Promise<{ items: MediaAsset[]; errors: string[] }> {
  const items: MediaAsset[] = [];
  const errors: string[] = [];
  for (const original of files) {
    try {
      const file = await shrink(original);
      if (file.size > MAX_BYTES) {
        const video = file.type.startsWith("video/");
        throw new Error(video ? "Videos over 4 MB can't be uploaded here. Put it on YouTube and paste the link." : "This file is over 4 MB. Please use a smaller one.");
      }
      const body = new FormData();
      body.append("file", file);
      for (const [k, v] of Object.entries(fields)) if (v) body.append(k, v);
      const res = await fetch("/api/admin/media/upload", { method: "POST", body });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.items?.[0]) throw new Error(data?.error || `Upload failed (${res.status})`);
      items.push(data.items[0]);
    } catch (err) {
      errors.push(`${original.name}: ${err instanceof Error ? err.message : "Upload failed"}`);
    }
  }
  return { items, errors };
}

/** Natural size of an image, needed by the photo viewer. Rejects when the address is not an image. */
export function imageSize(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error("That address is not a picture that can be opened."));
    img.src = src;
  });
}
