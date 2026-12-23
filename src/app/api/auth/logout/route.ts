import { NextResponse } from "next/server";
import { logActivity } from "@/lib/db/repository";
import {
  destroyCurrentSession,
  getClientIp,
  getCurrentAdmin,
  PREVIEW_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  verifySameOrigin,
} from "@/lib/auth/session";

export async function POST(request: Request) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const admin = await getCurrentAdmin();
  const ipAddress = await getClientIp();
  await destroyCurrentSession();

  if (admin) {
    await logActivity({
      userId: admin.user.id,
      userEmail: admin.user.email,
      action: "logout",
      entityType: "auth",
      entityLabel: admin.user.email,
      ipAddress,
    });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE_NAME);
  res.cookies.delete(PREVIEW_COOKIE_NAME);
  return res;
}
