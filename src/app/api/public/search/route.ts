import { NextResponse } from "next/server";
import { globalSearch } from "@/lib/db/repository";
import { isPreviewModeActive } from "@/lib/auth/session";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const preview = await isPreviewModeActive();
  const results = await globalSearch(q, preview);
  return NextResponse.json(results);
}
