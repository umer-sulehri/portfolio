import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  createRecord,
  getAdminUserCount,
  getAdminUserWithRoleByEmail,
  listRecords,
  logActivity,
} from "@/lib/db/repository";
import { hashPassword } from "@/lib/auth/crypto";
import {
  createAdminSession,
  getClientIp,
  SESSION_COOKIE_NAME,
  verifySameOrigin,
} from "@/lib/auth/session";
import { setupAdminSchema } from "@/lib/validation/schemas";
import type { AdminRole } from "@/types/cms";
import { isSupabaseConfigured } from "@/lib/db/supabase-client";

export async function GET() {
  try {
    const count = await getAdminUserCount();
    const provider = isSupabaseConfigured() ? "supabase" : "sqlite";
    return NextResponse.json({
      needsSetup: count === 0,
      database: {
        connected: true,
        provider,
        label: provider === "supabase" ? "Supabase PostgreSQL" : "Local SQLite",
      },
    });
  } catch (error) {
    const provider = isSupabaseConfigured() ? "supabase" : "sqlite";
    return NextResponse.json(
      {
        needsSetup: true,
        database: {
          connected: false,
          provider,
          label: provider === "supabase" ? "Supabase PostgreSQL" : "Local SQLite",
          error: error instanceof Error ? error.message : "Database connection failed",
        },
      },
      { status: 503 }
    );
  }
}

export async function POST(request: Request) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const count = await getAdminUserCount();
  const configuredToken = process.env.ADMIN_SETUP_TOKEN;

  const body = await request.json().catch(() => null);
  const parsed = setupAdminSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  if (count > 0) {
    if (!configuredToken || parsed.data.setupToken !== configuredToken) {
      return NextResponse.json(
        {
          error:
            "Initial admin setup is already completed. Sign in or provide a valid ADMIN_SETUP_TOKEN.",
        },
        { status: 403 }
      );
    }
  }

  const email = parsed.data.email.toLowerCase().trim();
  const existing = await getAdminUserWithRoleByEmail(email);
  if (existing) {
    return NextResponse.json(
      { error: "An administrator with this email already exists." },
      { status: 409 }
    );
  }

  const roles = await listRecords<AdminRole>("admin_roles");
  const superRole = roles.find((r) => r.slug === "super_admin");
  if (!superRole) {
    return NextResponse.json(
      { error: "System roles not initialized." },
      { status: 500 }
    );
  }

  const userId = crypto.randomUUID();
  await createRecord("admin_users", {
    id: userId,
    email,
    full_name: parsed.data.full_name.trim(),
    password_hash: hashPassword(parsed.data.password),
    role_id: superRole.id,
    is_active: true,
  });

  const ipAddress = await getClientIp();
  const { signedCookie, expiresAt } = await createAdminSession(userId, {
    ipAddress,
    userAgent: request.headers.get("user-agent") || "",
  });

  await logActivity({
    userId,
    userEmail: email,
    action: "admin_setup",
    entityType: "admin_users",
    entityId: userId,
    entityLabel: email,
    ipAddress,
  });

  const res = NextResponse.json({ ok: true, email });
  res.cookies.set(SESSION_COOKIE_NAME, signedCookie, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
  return res;
}
