import { NextResponse } from "next/server";
import {
  isPreviewModeActive,
  PREVIEW_COOKIE_NAME,
  requireAdminApi,
  verifySameOrigin,
} from "@/lib/auth/session";

export async function GET() {
  const auth = await requireAdminApi("dashboard:view");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const enabled = await isPreviewModeActive();
  return NextResponse.json({ previewMode: enabled });
}

export async function POST(request: Request) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const auth = await requireAdminApi("dashboard:view");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const body = await request.json().catch(() => ({}));
  const enabled = Boolean(body.enabled);
  const res = NextResponse.json({ previewMode: enabled });
  if (enabled) {
    res.cookies.set(PREVIEW_COOKIE_NAME, "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });
  } else {
    res.cookies.delete(PREVIEW_COOKIE_NAME);
  }
  return res;
}
