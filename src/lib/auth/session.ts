import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import {
  createRecord,
  deleteRecord,
  getRecordByField,
  getRecordById,
  updateRecord,
} from "@/lib/db/repository";
import { sha256, signToken, verifySignedToken } from "./crypto";
import type { AdminRole, AdminUser, Permission } from "@/types/cms";

export const SESSION_COOKIE_NAME = "umer_admin_session";
export const PREVIEW_COOKIE_NAME = "umer_preview_mode";
const SESSION_TTL_DAYS = 7;

export interface AuthenticatedAdmin {
  user: AdminUser;
  role: AdminRole;
  permissions: Permission[];
  sessionId: string;
}

interface SessionRow {
  id: string;
  user_id: string;
  token_hash: string;
  ip_address: string;
  user_agent: string;
  expires_at: string;
  created_at: string;
}

export async function createAdminSession(
  userId: string,
  meta?: { ipAddress?: string; userAgent?: string }
): Promise<{ signedCookie: string; expiresAt: Date }> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = sha256(rawToken);
  const expiresAt = new Date(
    Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000
  );

  await createRecord<SessionRow>("admin_sessions", {
    id: crypto.randomUUID(),
    user_id: userId,
    token_hash: tokenHash,
    ip_address: meta?.ipAddress || "",
    user_agent: (meta?.userAgent || "").slice(0, 240),
    expires_at: expiresAt.toISOString(),
  });

  await updateRecord("admin_users", userId, {
    last_login_at: new Date().toISOString(),
  });

  return {
    signedCookie: signToken(rawToken),
    expiresAt,
  };
}

export async function getCurrentAdmin(): Promise<AuthenticatedAdmin | null> {
  try {
    const cookieStore = await cookies();
    const rawCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawCookie) return null;

    const rawToken = verifySignedToken(rawCookie);
    if (!rawToken) return null;

    const tokenHash = sha256(rawToken);
    const session = await getRecordByField<SessionRow>(
      "admin_sessions",
      "token_hash",
      tokenHash
    );
    if (!session) return null;

    if (new Date(session.expires_at).getTime() <= Date.now()) {
      await deleteRecord("admin_sessions", session.id);
      return null;
    }

    const user = await getRecordById<AdminUser & { password_hash?: string }>(
      "admin_users",
      session.user_id
    );
    if (!user || !user.is_active) return null;

    const role = await getRecordById<AdminRole>("admin_roles", user.role_id);
    if (!role) return null;

    const safeUser: AdminUser = {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role_id: user.role_id,
      role,
      is_active: user.is_active,
      last_login_at: user.last_login_at,
      created_at: user.created_at,
      updated_at: user.updated_at,
    };

    return {
      user: safeUser,
      role,
      permissions: role.permissions || [],
      sessionId: session.id,
    };
  } catch {
    return null;
  }
}

export async function isPreviewModeActive(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    if (cookieStore.get(PREVIEW_COOKIE_NAME)?.value !== "1") {
      return false;
    }
    const admin = await getCurrentAdmin();
    return Boolean(admin);
  } catch {
    return false;
  }
}

export function hasPermission(
  admin: AuthenticatedAdmin | null,
  permission?: Permission
): boolean {
  if (!admin) return false;
  if (admin.role.slug === "super_admin") return true;
  if (!permission) return true;
  return admin.permissions.includes(permission);
}

export async function requireAdminApi(
  permission?: Permission
): Promise<
  | { ok: true; admin: AuthenticatedAdmin }
  | { ok: false; status: 401 | 403; error: string }
> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return { ok: false, status: 401, error: "Authentication required." };
  }
  if (permission && !hasPermission(admin, permission)) {
    return {
      ok: false,
      status: 403,
      error: `Forbidden: missing permission '${permission}'.`,
    };
  }
  return { ok: true, admin };
}

export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawCookie) {
    const rawToken = verifySignedToken(rawCookie);
    if (rawToken) {
      const session = await getRecordByField<SessionRow>(
        "admin_sessions",
        "token_hash",
        sha256(rawToken)
      );
      if (session) {
        await deleteRecord("admin_sessions", session.id);
      }
    }
  }
}

export async function verifySameOrigin(request: Request): Promise<boolean> {
  const origin = request.headers.get("origin");
  if (!origin) return true; // Non-browser/same-origin server requests without Origin header
  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return false;
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === host;
  } catch {
    return false;
  }
}

export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return h.get("x-real-ip") || "127.0.0.1";
}
