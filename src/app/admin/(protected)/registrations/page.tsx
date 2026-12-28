"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Check, Download, Mail, MessageCircle, Trash2, UserCheck, X } from "lucide-react";
import type { EventRegistration, RegistrationStatus } from "@/lib/db/registrations";

type EventInfo = { id: string; title: string; slug: string; date: string; venue: string; capacity: number; registration: boolean };

const TABS: { key: RegistrationStatus | "all"; label: string }[] = [
  { key: "pending", label: "Waiting" },
  { key: "approved", label: "Approved" },
  { key: "declined", label: "Declined" },
  { key: "all", label: "All" },
];
const BADGE: Record<RegistrationStatus, string> = {
  pending: "border-amber-500/40 text-amber-300",
  approved: "border-emerald-500/40 text-emerald-300",
  declined: "border-[#3a3a3a] text-[#A3A3A3]",
};
const btn = "inline-flex items-center gap-1.5 border px-3 py-2 text-xs disabled:opacity-50";

/** wa.me needs the country code: a local 03xx number becomes 923xx. */
const whatsapp = (phone: string) => {
  const digits = phone.replace(/\D/g, "").replace(/^00/, "");
  return digits.startsWith("0") ? `92${digits.slice(1)}` : digits;
};

/** Spreadsheet apps run cells that start with these characters, and this text comes from the public. */
const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;

export default function AdminRegistrationsPage() {
  const [items, setItems] = useState<EventRegistration[] | null>(null);
  const [events, setEvents] = useState<EventInfo[]>([]);
  const [eventId, setEventId] = useState("");
  const [tab, setTab] = useState<RegistrationStatus | "all">("pending");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setEventId(new URLSearchParams(window.location.search).get("event") ?? "");
    fetch("/api/admin/registrations")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setItems(data.registrations);
        setEvents(data.events);
      })
      .catch((e) => {
        setItems([]);
        setError(e.message || "Registrations could not be loaded.");
      });
  }, []);

  const inEvent = useMemo(() => (items ?? []).filter((r) => !eventId || r.event_id === eventId), [items, eventId]);
  const shown = inEvent.filter((r) => tab === "all" || r.status === tab);
  const count = (key: (typeof TABS)[number]["key"]) => (key === "all" ? inEvent.length : inEvent.filter((r) => r.status === key).length);
  const event = events.find((e) => e.id === eventId);
  const approved = count("approved");
  const known = [...events.filter((e) => e.registration || items?.some((r) => r.event_id === e.id))];

  const call = async (id: string, init: RequestInit, url = "/api/admin/registrations") => {
    setBusy(id);
    setError("");
    try {
      const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...init });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      return data;
    } catch (e) {
      setError((e as Error).message || "That did not work. Please try again.");
      return null;
    } finally {
      setBusy("");
    }
  };

  const decide = async (r: EventRegistration, status: RegistrationStatus) => {
    const data = await call(r.id, { method: "PATCH", body: JSON.stringify({ id: r.id, status }) });
    if (data) setItems((prev) => (prev ?? []).map((x) => (x.id === r.id ? data.item : x)));
  };

  const remove = async (r: EventRegistration) => {
    if (!window.confirm(`Delete the registration of ${r.name}? This cannot be undone.`)) return;
    const data = await call(r.id, { method: "DELETE" }, `/api/admin/registrations?id=${r.id}`);
    if (data) setItems((prev) => (prev ?? []).filter((x) => x.id !== r.id));
  };

  const messageFor = (r: EventRegistration) => {
    const e = events.find((x) => x.id === r.event_id);
    const link = e ? `${window.location.origin}/events/${e.slug}/request/${r.id}` : "";
    const lines = {
      approved: `Your registration for ${r.event_title} is approved.${e ? `\n\n${[e.date, e.venue].filter(Boolean).join("\n")}` : ""}`,
      declined: `Thank you for registering for ${r.event_title}. We could not give you a seat this time.`,
      pending: `Thank you for registering for ${r.event_title}. Your request is being reviewed.`,
    };
    return `Hi ${r.name},\n\n${lines[r.status]}${link ? `\n\nYour registration: ${link}` : ""}`;
  };

  const exportCsv = () => {
    const head = ["Event", "Name", "Email", "Phone", "Organization", "Note", "Status", "Registered"];
    const rows = shown.map((r) => [r.event_title, r.name, r.email, r.phone, r.organization, r.note, r.status, r.created_at].map(cell).join(","));
    const url = URL.createObjectURL(new Blob(["\uFEFF", [head.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `registrations-${event?.slug ?? "all-events"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <h1 className="font-display text-4xl text-[#F5F5F0]">Registrations</h1>
          <p className="text-sm text-[#A3A3A3] mt-1">People who asked for a seat at your events. Approve or decline each one.</p>
        </div>
        <button type="button" onClick={exportCsv} disabled={!shown.length} className={`${btn} border-[#262626] bg-[#171717]`}>
          <Download className="w-3.5 h-3.5" /> Export this list
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select aria-label="Event" value={eventId} onChange={(e) => setEventId(e.target.value)} className="bg-[#171717] border border-[#262626] px-3 py-2 text-sm max-w-full">
          <option value="">All events</option>
          {known.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title}
            </option>
          ))}
        </select>
        <div className="flex flex-wrap" role="group" aria-label="Status">
          {TABS.map((t) => (
            <button key={t.key} type="button" aria-pressed={tab === t.key} onClick={() => setTab(t.key)} className={`px-3 py-2 text-sm border border-[#262626] -ml-px ${tab === t.key ? "bg-[#315EAA] text-white" : "bg-[#171717] text-[#A3A3A3]"}`}>
              {t.label} {count(t.key)}
            </button>
          ))}
        </div>
        {event ? (
          <p className="text-sm text-[#A3A3A3]">
            {event.capacity ? `${approved} of ${event.capacity} seats approved` : `${approved} approved, no seat limit`}
          </p>
        ) : null}
      </div>

      {event && event.capacity > 0 && approved >= event.capacity ? (
        <p className="border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">All seats are filled, so the public form is closed. You can still approve people who already registered.</p>
      ) : null}
      {error ? (
        <p role="alert" className="border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      ) : null}

      {items === null ? (
        <p className="border border-[#262626] bg-[#111111] p-12 text-center text-sm text-[#A3A3A3]">Loading registrations</p>
      ) : !shown.length ? (
        <div className="border border-[#262626] bg-[#111111] p-12 text-center space-y-2">
          <UserCheck className="w-7 h-7 text-[#315EAA] mx-auto" />
          <p className="font-display text-2xl">{inEvent.length ? "Nobody in this list" : "No registrations yet"}</p>
          <p className="text-sm text-[#A3A3A3]">
            To open registration, edit an event in{" "}
            <Link href="/admin/events" className="underline">
              Events & Workshops
            </Link>{" "}
            and tick “Let people register on my site”.
          </p>
        </div>
      ) : (
        <ul className="border border-[#262626] divide-y divide-[#262626] bg-[#111111]">
          {shown.map((r) => (
            <li key={r.id} className="p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <p className="flex flex-wrap items-center gap-2 text-[#F5F5F0]">
                  <strong className="font-medium break-words">{r.name}</strong>
                  <span className={`px-2 py-0.5 text-[11px] border ${BADGE[r.status]}`}>{r.status === "pending" ? "waiting" : r.status}</span>
                </p>
                <p className="text-sm text-[#A3A3A3] break-words">{[r.email, r.phone, r.organization].filter(Boolean).join(" · ")}</p>
                <p className="text-xs text-[#A3A3A3]">
                  {r.event_title} · {new Date(r.created_at).toLocaleString()}
                </p>
                {r.note ? <p className="text-sm text-[#F5F5F0]/90 whitespace-pre-line break-words pt-1">{r.note}</p> : null}
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                {r.status !== "approved" ? (
                  <button type="button" disabled={busy === r.id} onClick={() => decide(r, "approved")} className={`${btn} border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/10`}>
                    <Check className="w-3.5 h-3.5" /> Approve
                  </button>
                ) : null}
                {r.status !== "declined" ? (
                  <button type="button" disabled={busy === r.id} onClick={() => decide(r, "declined")} className={`${btn} border-[#3a3a3a] text-[#F5F5F0] hover:bg-[#171717]`}>
                    <X className="w-3.5 h-3.5" /> Decline
                  </button>
                ) : null}
                <a href={`mailto:${r.email}?subject=${encodeURIComponent(r.event_title)}&body=${encodeURIComponent(messageFor(r))}`} className={`${btn} border-[#262626] text-[#F5F5F0] hover:border-[#315EAA]`}>
                  <Mail className="w-3.5 h-3.5" /> Email
                </a>
                {r.phone ? (
                  <a href={`https://wa.me/${whatsapp(r.phone)}?text=${encodeURIComponent(messageFor(r))}`} target="_blank" rel="noreferrer" className={`${btn} border-[#262626] text-[#F5F5F0] hover:border-[#315EAA]`}>
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                ) : null}
                <button type="button" disabled={busy === r.id} onClick={() => remove(r)} aria-label={`Delete the registration of ${r.name}`} className={`${btn} border-[#262626] text-red-400`}>
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
