import { NextResponse } from "next/server";
import {
  checkRateLimit,
  getAdminUserWithRoleByEmail,
  logActivity,
} from "@/lib/db/repository";
import { sha256, verifyPassword } from "@/lib/auth/crypto";
import {
  createAdminSession,
  getClientIp,
  SESSION_COOKIE_NAME,
  verifySameOrigin,
} from "@/lib/auth/session";
import { loginSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const ipAddress = await getClientIp();
  const rl = await checkRateLimit(`login:${sha256(ipAddress)}`, 10, 15);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait 15 minutes." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials" },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase().trim();
  const match = await getAdminUserWithRoleByEmail(email);
  if (!match || !match.user.is_active) {
    await logActivity({
      userEmail: email,
      action: "login_failed",
      entityType: "auth",
      entityLabel: email,
      ipAddress,
    });
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const valid = verifyPassword(parsed.data.password, match.user.password_hash);
  if (!valid) {
    await logActivity({
      userId: match.user.id,
      userEmail: email,
      action: "login_failed",
      entityType: "auth",
      entityLabel: email,
      ipAddress,
    });
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const { signedCookie, expiresAt } = await createAdminSession(match.user.id, {
    ipAddress,
    userAgent: request.headers.get("user-agent") || "",
  });

  await logActivity({
    userId: match.user.id,
    userEmail: email,
    action: "login_success",
    entityType: "auth",
    entityLabel: email,
    ipAddress,
  });

  const res = NextResponse.json({
    ok: true,
    user: {
      id: match.user.id,
      email: match.user.email,
      full_name: match.user.full_name,
      role: match.role,
    },
  });

  res.cookies.set(SESSION_COOKIE_NAME, signedCookie, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return res;
}
