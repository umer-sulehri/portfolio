import { NextResponse } from "next/server";
import { z } from "zod";
import { sha256 } from "@/lib/auth/crypto";
import { getClientIp, verifySameOrigin } from "@/lib/auth/session";
import { countApproved, createRegistration } from "@/lib/db/registrations";
import { checkRateLimit, getRecordById, getSingletonProfile } from "@/lib/db/repository";
import { eventExtras, registrationState } from "@/lib/site/events";
import { sanitizePlainText } from "@/lib/validation/schemas";
import type { EventItem } from "@/types/cms";

const schema = z.object({
  event_id: z.string().uuid(),
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  phone: z.string().trim().max(30).regex(/^[+\d][\d\s()-]{6,}$|^$/, "Please enter a valid phone number").optional().default(""),
  organization: z.string().trim().max(120).optional().default(""),
  note: z.string().trim().max(1000, "Please keep the note under 1000 characters").optional().default(""),
  website_url: z.string().optional().default(""), // Honeypot
});

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  if (!(await verifySameOrigin(request))) return fail("Invalid origin", 403);

  // A whole class can share one address, so this is looser than the contact form.
  const ip = sha256(await getClientIp());
  if (!(await checkRateLimit(`register:${ip}`, 40, 15)).allowed) return fail("Too many registrations from this network. Please try again in a few minutes.", 429);

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || "Please check the form.", 400);
  const input = parsed.data;
  if (input.website_url.trim()) return NextResponse.json({ ok: true });

  const [event, profile] = await Promise.all([getRecordById<EventItem>("events", input.event_id), getSingletonProfile()]);
  if (!event || event.status !== "published") return fail("This event is not available.", 404);

  const extras = eventExtras(profile, event.id);
  const approved = extras.registration && extras.capacity ? await countApproved(event.id) : 0;
  const state = registrationState(event, extras, approved);
  if (state === "full") return fail("All seats are taken.", 409);
  if (state !== "open") return fail("Registration is closed for this event.", 409);

  const saved = await createRegistration({
    eventId: event.id,
    eventTitle: event.title,
    name: sanitizePlainText(input.name),
    email: input.email.toLowerCase(),
    phone: sanitizePlainText(input.phone),
    organization: sanitizePlainText(input.organization),
    note: sanitizePlainText(input.note),
    ipHash: ip,
  });
  if (!saved) return fail("This email has already registered for this event.", 409);
  return NextResponse.json({ ok: true, link: `/events/${event.slug}/request/${saved.id}` }, { status: 201 });
}
