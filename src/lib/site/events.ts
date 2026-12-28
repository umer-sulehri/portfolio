import type { EventItem, Profile } from "@/types/cms";

/**
 * Seats, registration and numbers for an event.
 * Saved from the event form into profiles.hero_settings.events, keyed by event id, so they need no extra table.
 */
export type EventStat = { label: string; value: string };
export type EventExtras = {
  registration: boolean;
  /** Last day to register, YYYY-MM-DD. Empty keeps it open until the event day. */
  closesOn: string;
  /** 0 means no limit. */
  capacity: number;
  stats: EventStat[];
};

/** The names these fields carry in the admin event form. */
export const EXTRA_FIELDS = ["registration_open", "registration_closes", "capacity", "stats"] as const;

const NO_EXTRAS: EventExtras = { registration: false, closesOn: "", capacity: 0, stats: [] };

type Raw = Record<string, unknown>;
const obj = (v: unknown): Raw => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : {});

/** A real calendar day in YYYY-MM-DD, or an empty string. */
export function dayOf(v: unknown): string {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return "";
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v) ? v : "";
}

/** Reads "Attendees: 120" or "120 attendees". */
export function parseStat(line: string): EventStat | null {
  const named = line.match(/^\s*([^:]{1,40}?)\s*:\s*(.{1,30}?)\s*$/);
  if (named) return { label: named[1], value: named[2] };
  const counted = line.match(/^\s*(\d[\d.,]*[kK]?[+%]?)\s+(.{1,40}?)\s*$/);
  return counted ? { label: counted[2][0].toUpperCase() + counted[2].slice(1), value: counted[1] } : null;
}

export function normalizeExtras(input: unknown): EventExtras {
  const r = obj(input);
  return {
    registration: r.registration === true,
    closesOn: dayOf(r.closesOn),
    capacity: typeof r.capacity === "number" && r.capacity > 0 ? Math.min(100000, Math.round(r.capacity)) : 0,
    stats: (Array.isArray(r.stats) ? r.stats : [])
      .slice(0, 8)
      .map((s) => ({ label: String(obj(s).label ?? "").trim().slice(0, 40), value: String(obj(s).value ?? "").trim().slice(0, 30) }))
      .filter((s) => s.label && s.value),
  };
}

export function eventExtras(profile: Pick<Profile, "hero_settings">, eventId: string): EventExtras {
  const all = obj(profile.hero_settings?.events);
  return eventId in all ? normalizeExtras(all[eventId]) : NO_EXTRAS;
}

/** Today in Lahore, where the events happen. */
export function today(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

export function longDate(day: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
}

export function eventDate(event: Pick<EventItem, "display_date" | "event_date">): string {
  return event.display_date || (dayOf(event.event_date) ? longDate(event.event_date) : event.event_date);
}

/** Without a full date an event counts as past, unless people can register for it. */
export function isUpcoming(event: Pick<EventItem, "event_date">, extras: EventExtras): boolean {
  const day = dayOf(event.event_date);
  return day ? day >= today() : extras.registration;
}

export type Registration = "open" | "full" | "closed" | "none";

export function registrationState(event: Pick<EventItem, "event_date">, extras: EventExtras, approved: number): Registration {
  if (!extras.registration || !isUpcoming(event, extras)) return "none";
  if (extras.closesOn && extras.closesOn < today()) return "closed";
  return extras.capacity && approved >= extras.capacity ? "full" : "open";
}

/** Upcoming events soonest first, then past ones in the order set in the admin. */
export function splitEvents(events: EventItem[], profile: Pick<Profile, "hero_settings">) {
  const rows = events.map((event) => ({ event, extras: eventExtras(profile, event.id) }));
  const day = (r: (typeof rows)[number]) => dayOf(r.event.event_date) || "9999";
  return {
    upcoming: rows.filter((r) => isUpcoming(r.event, r.extras)).sort((a, b) => day(a).localeCompare(day(b))),
    past: rows
      .filter((r) => !isUpcoming(r.event, r.extras))
      .sort((a, b) => a.event.sort_order - b.event.sort_order || b.event.event_date.localeCompare(a.event.event_date)),
  };
}

/** Adds up the attendance entered for each event. Empty until at least one is filled in. */
export function totalAttendance(rows: { extras: EventExtras }[]): string {
  let sum = 0;
  let rounded = false;
  for (const { extras } of rows) {
    const stat = extras.stats.find((s) => /attend|participant|people|guest/i.test(s.label) && /^\d[\d,]*\+?$/.test(s.value));
    if (!stat) continue;
    sum += Number(stat.value.replace(/\D/g, ""));
    rounded ||= stat.value.endsWith("+");
  }
  return sum ? `${sum.toLocaleString("en-US")}${rounded ? "+" : ""}` : "";
}
