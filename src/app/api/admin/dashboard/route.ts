import { NextResponse } from "next/server";
import { getDashboardStats } from "@/lib/db/repository";
import { requireAdminApi } from "@/lib/auth/session";

export async function GET() {
  const auth = await requireAdminApi("dashboard:view");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const stats = await getDashboardStats();
  return NextResponse.json(stats);
}
