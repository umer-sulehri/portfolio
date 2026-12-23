import { NextResponse } from "next/server";
import {
  exportDatabaseBackup,
  logActivity,
  restoreDatabaseBackup,
} from "@/lib/db/repository";
import {
  getClientIp,
  requireAdminApi,
  verifySameOrigin,
} from "@/lib/auth/session";

export async function GET() {
  const auth = await requireAdminApi("backup:manage");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const backup = await exportDatabaseBackup();
  await logActivity({
    userId: auth.admin.user.id,
    userEmail: auth.admin.user.email,
    action: "backup_export",
    entityType: "system",
    ipAddress: await getClientIp(),
  });

  return new NextResponse(JSON.stringify(backup, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="umer-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}

export async function POST(request: Request) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const auth = await requireAdminApi("backup:manage");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const payload = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!payload) {
    return NextResponse.json({ error: "Invalid backup JSON" }, { status: 400 });
  }

  try {
    const result = await restoreDatabaseBackup(payload);
    await logActivity({
      userId: auth.admin.user.id,
      userEmail: auth.admin.user.email,
      action: "backup_restore",
      entityType: "system",
      details: result,
      ipAddress: await getClientIp(),
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Restore failed" },
      { status: 400 }
    );
  }
}
