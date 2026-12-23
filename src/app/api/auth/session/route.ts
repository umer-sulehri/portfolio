import { NextResponse } from "next/server";
import { getCurrentAdmin, isPreviewModeActive } from "@/lib/auth/session";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  const previewMode = await isPreviewModeActive();
  return NextResponse.json({
    authenticated: true,
    previewMode,
    user: admin.user,
    role: admin.role,
    permissions: admin.permissions,
  });
}
