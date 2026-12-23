// Server-only: uses the filesystem. Do not import from client components.
import fs from "node:fs";
import path from "node:path";
import type { PublicBundle } from "@/lib/db/repository";
import { presentation } from "@/content/presentation";

/**
 * CV download link: a published resume from the CMS wins; otherwise the static
 * file in /public, but only if it actually exists (never render a broken link).
 */
export function resolveCvUrl(bundle: PublicBundle): string | null {
  const resume = bundle.resumes.find((r) => r.status === "published" && r.download_enabled && r.is_active);
  if (resume) return `/api/public/resume/${resume.id}`;
  const file = path.join(process.cwd(), "public", presentation.cvFile);
  return fs.existsSync(file) ? presentation.cvFile : null;
}
