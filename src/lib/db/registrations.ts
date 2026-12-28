import crypto from "node:crypto";
import { getSessionSecret } from "@/lib/auth/crypto";
import { normalizeExtras, type EventExtras } from "@/lib/site/events";
import type { ContactInquiry, Profile } from "@/types/cms";
import { createRecord, deleteRecord, getRecordById, getSingletonProfile, updateRecord } from "./repository";
import { getSqliteDb } from "./sqlite-client";
import { ensureSeeded } from "./seed-runner";
import { getSupabaseAdminClient, isSupabaseConfigured } from "./supabase-client";

/**
 * Event registrations live in the private contact_inquiries table, marked by inquiry_type "event:<event id>".
 * This file is the only place that knows how a registration maps onto that table.
 */
const TABLE = "contact_inquiries";
const PREFIX = "event:";

export type RegistrationStatus = "pending" | "approved" | "declined";
export type EventRegistration = {
  id: string;
  event_id: string;
  event_title: string;
  name: string;
  email: string;
  phone: string;
  organization: string;
  note: string;
  status: RegistrationStatus;
  created_at: string;
};

const TO_DB = { pending: "new", approved: "replied", declined: "archived" } as const;

export const isRegistrationStatus = (v: unknown): v is RegistrationStatus => typeof v === "string" && Object.hasOwn(TO_DB, v);
const isRegistration = (row: ContactInquiry) => row.inquiry_type.startsWith(PREFIX);

function toRegistration(row: ContactInquiry): EventRegistration {
  let extra: { phone?: string; note?: string } = {};
  try {
    extra = JSON.parse(row.message);
  } catch {
    extra = { note: row.message };
  }
  return {
    id: row.id,
    event_id: row.inquiry_type.slice(PREFIX.length),
    event_title: row.subject,
    name: row.name,
    email: row.email,
    phone: extra.phone ?? "",
    organization: row.company,
    note: extra.note ?? "",
    status: row.status === "replied" ? "approved" : row.status === "archived" ? "declined" : "pending",
    created_at: row.created_at,
  };
}

/** Every row of one kind, newest first. Supabase returns at most 1000 rows a request, so it reads in pages. */
async function readRows(kind: "registrations" | "messages"): Promise<ContactInquiry[]> {
  if (!isSupabaseConfigured()) {
    ensureSeeded();
    const rows = getSqliteDb()
      .prepare(`SELECT * FROM ${TABLE} WHERE inquiry_type ${kind === "messages" ? "NOT LIKE" : "LIKE"} ? ORDER BY created_at DESC`)
      .all(`${PREFIX}%`) as unknown as ContactInquiry[];
    return rows.map((r) => ({ ...r, is_read: Boolean(r.is_read) }));
  }
  const out: ContactInquiry[] = [];
  for (let from = 0; ; from += 1000) {
    const base = getSupabaseAdminClient().from(TABLE).select("*");
    const { data, error } = await (kind === "messages" ? base.not("inquiry_type", "like", `${PREFIX}%`) : base.like("inquiry_type", `${PREFIX}%`))
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, from + 999);
    if (error) throw new Error(error.message);
    out.push(...(data as ContactInquiry[]));
    if (data.length < 1000) return out;
  }
}

export const listContactMessages = () => readRows("messages");
export const listRegistrations = async () => (await readRows("registrations")).map(toRegistration);

export async function countApproved(eventId: string): Promise<number> {
  if (!isSupabaseConfigured()) {
    ensureSeeded();
    const row = getSqliteDb()
      .prepare(`SELECT COUNT(*) AS n FROM ${TABLE} WHERE inquiry_type = ? AND status = ?`)
      .get(PREFIX + eventId, TO_DB.approved) as { n: number };
    return row.n;
  }
  const { count, error } = await getSupabaseAdminClient()
    .from(TABLE)
    .select("id", { count: "exact", head: true })
    .eq("inquiry_type", PREFIX + eventId)
    .eq("status", TO_DB.approved);
  if (error) throw new Error(error.message);
  return count ?? 0;
}

/** One id per person and event. It cannot be guessed, so it also works as the link to the decision. */
function registrationId(eventId: string, email: string): string {
  const h = crypto.createHmac("sha256", getSessionSecret()).update(`registration:${eventId}:${email}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** Returns null when this email has already registered for the event. */
export async function createRegistration(input: {
  eventId: string;
  eventTitle: string;
  name: string;
  email: string;
  phone: string;
  organization: string;
  note: string;
  ipHash: string;
}): Promise<EventRegistration | null> {
  const id = registrationId(input.eventId, input.email);
  if (await getRecordById(TABLE, id)) return null;
  try {
    const row = await createRecord<ContactInquiry>(TABLE, {
      id,
      name: input.name,
      email: input.email,
      company: input.organization,
      inquiry_type: PREFIX + input.eventId,
      subject: input.eventTitle,
      message: JSON.stringify({ phone: input.phone, note: input.note }),
      status: TO_DB.pending,
      is_read: false,
      internal_notes: "",
      ip_hash: input.ipHash,
      user_agent: "",
    });
    return toRegistration(row);
  } catch (err) {
    // Two clicks at the same moment: the first one is already saved.
    if (await getRecordById(TABLE, id)) return null;
    throw err;
  }
}

export async function getRegistration(id: string): Promise<EventRegistration | null> {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) return null;
  const row = await getRecordById<ContactInquiry>(TABLE, id);
  return row && isRegistration(row) ? toRegistration(row) : null;
}

export async function setRegistrationStatus(id: string, status: RegistrationStatus): Promise<EventRegistration | null> {
  if (!(await getRegistration(id))) return null;
  const row = await updateRecord<ContactInquiry>(TABLE, id, { status: TO_DB[status], is_read: status !== "pending" });
  return row && toRegistration(row);
}

export async function deleteRegistration(id: string): Promise<boolean> {
  return (await getRegistration(id)) ? deleteRecord(TABLE, id) : false;
}

/** Saves the numbers and registration settings of one event. `null` removes them. */
export async function saveEventExtras(eventId: string, extras: EventExtras | null): Promise<void> {
  const profile = await getSingletonProfile();
  const all = { ...profile.hero_settings.events };
  if (extras) all[eventId] = normalizeExtras(extras);
  else if (eventId in all) delete all[eventId];
  else return;
  await updateRecord<Profile>("profiles", profile.id, { hero_settings: { ...profile.hero_settings, events: all } });
}
