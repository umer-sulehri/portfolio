import { NextResponse } from "next/server";
import { getRecordById, updateRecord } from "@/lib/db/repository";
import type { ResumeItem } from "@/types/cms";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const resume = await getRecordById<ResumeItem>("resumes", id);
  if (!resume || resume.status !== "published" || !resume.download_enabled) {
    return NextResponse.json({ error: "Resume not available" }, { status: 404 });
  }

  await updateRecord("resumes", resume.id, {
    download_count: (resume.download_count || 0) + 1,
  });

  if (resume.file_url.startsWith("/")) {
    return NextResponse.redirect(new URL(resume.file_url, request.url));
  }
  return NextResponse.redirect(resume.file_url);
}
