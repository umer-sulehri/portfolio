import { NextResponse } from "next/server";
import { getClientIp, requireAdminApi, verifySameOrigin, type AuthenticatedAdmin } from "@/lib/auth/session";
import { deleteRegistration, isRegistrationStatus, listRegistrations, setRegistrationStatus } from "@/lib/db/registrations";
import { getSingletonProfile, listRecords, logActivity } from "@/lib/db/repository";
import { eventDate, eventExtras } from "@/lib/site/events";
import type { EventItem } from "@/types/cms";

const PERMISSION = "inquiries:manage";
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

const log = async (admin: AuthenticatedAdmin, action: string, id: string, label = "") =>
  logActivity({ userId: admin.user.id, userEmail: admin.user.email, action, entityType: "event_registration", entityId: id, entityLabel: label, ipAddress: await getClientIp() });

export async function GET() {
  const auth = await requireAdminApi(PERMISSION);
  if (!auth.ok) return fail(auth.error, auth.status);
  const [registrations, events, profile] = await Promise.all([listRegistrations(), listRecords<EventItem>("events"), getSingletonProfile()]);
  return NextResponse.json({
    registrations,
    events: events.map((e) => {
      const extras = eventExtras(profile, e.id);
      return { id: e.id, title: e.title, slug: e.slug, date: eventDate(e), venue: [e.venue, e.location].filter(Boolean).join(", "), capacity: extras.capacity, registration: extras.registration };
    }),
  });
}

export async function PATCH(request: Request) {
  if (!(await verifySameOrigin(request))) return fail("Invalid origin", 403);
  const auth = await requireAdminApi(PERMISSION);
  if (!auth.ok) return fail(auth.error, auth.status);
  const body = await request.json().catch(() => null);
  if (typeof body?.id !== "string" || !isRegistrationStatus(body.status)) return fail("Invalid request", 400);
  const item = await setRegistrationStatus(body.id, body.status);
  if (!item) return fail("Registration not found", 404);
  await log(auth.admin, body.status, item.id, item.event_title);
  return NextResponse.json({ item });
}

export async function DELETE(request: Request) {
  if (!(await verifySameOrigin(request))) return fail("Invalid origin", 403);
  const auth = await requireAdminApi(PERMISSION);
  if (!auth.ok) return fail(auth.error, auth.status);
  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!(await deleteRegistration(id))) return fail("Registration not found", 404);
  await log(auth.admin, "delete", id);
  return NextResponse.json({ ok: true });
}
