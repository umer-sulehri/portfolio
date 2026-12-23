"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Download, Mail, Trash2 } from "lucide-react";
import type { ContactInquiry } from "@/types/cms";

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [selected, setSelected] = useState<ContactInquiry | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [toast, setToast] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/crud/contact_inquiries");
    const data = await res.json();
    setInquiries(data.items || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateInquiry = async (
    inq: ContactInquiry,
    patch: Partial<ContactInquiry>
  ) => {
    const res = await fetch("/api/admin/crud/contact_inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: inq.id, ...patch }),
    });
    if (res.ok) {
      const { item } = await res.json();
      setInquiries((prev) => prev.map((x) => (x.id === item.id ? item : x)));
      if (selected?.id === item.id) setSelected(item);
      notify("Inquiry updated.");
    }
  };

  const deleteInquiry = async (id: string) => {
    if (!window.confirm("Delete this inquiry?")) return;
    const res = await fetch(`/api/admin/crud/contact_inquiries?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setInquiries((prev) => prev.filter((x) => x.id !== id));
      if (selected?.id === id) setSelected(null);
      notify("Inquiry deleted.");
    }
  };

  const exportCsv = () => {
    const headers = [
      "Date",
      "Name",
      "Email",
      "Company",
      "Category",
      "Subject",
      "Message",
      "Status",
      "Notes",
    ];
    const rows = inquiries.map((i) =>
      [
        i.created_at,
        i.name,
        i.email,
        i.company,
        i.inquiry_type,
        i.subject,
        i.message.replace(/\n/g, " "),
        i.status,
        i.internal_notes.replace(/\n/g, " "),
      ]
        .map((val) => `"${String(val || "").replace(/"/g, '""')}"`)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `contact-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filtered = inquiries.filter((i) =>
    statusFilter === "all" ? true : i.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <p className="font-mono-label text-[11px] text-[#315EAA]">INBOX</p>
          <h1 className="font-display text-4xl text-[#F5F5F0]">
            Contact Inquiries
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#171717] border border-[#262626] px-3 py-2 text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="in_review">In Review</option>
            <option value="replied">Replied</option>
            <option value="archived">Archived</option>
          </select>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-2 border border-[#262626] bg-[#171717] px-4 py-2 text-xs font-mono-label hover:border-[#315EAA]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {toast ? (
        <div className="border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-300 flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="border border-[#262626] bg-[#111111] p-12 text-center space-y-2">
          <Mail className="w-7 h-7 text-[#315EAA] mx-auto" />
          <p className="font-display text-2xl">No Inquiries Yet</p>
          <p className="text-xs text-[#A3A3A3]">
            Messages submitted via the public Contact form appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 border border-[#262626] divide-y divide-[#262626] bg-[#111111]">
            {filtered.map((inq) => (
              <button
                key={inq.id}
                type="button"
                onClick={() => {
                  setSelected(inq);
                  if (!inq.is_read) updateInquiry(inq, { is_read: true });
                }}
                className={`w-full text-left p-4 space-y-1.5 transition-colors ${
                  selected?.id === inq.id ? "bg-[#1b2230]" : "hover:bg-[#171717]"
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono-label">
                  <span className={inq.is_read ? "text-[#A3A3A3]" : "text-[#315EAA] font-bold"}>
                    {inq.is_read ? inq.status : "UNREAD · " + inq.status}
                  </span>
                  <span className="text-[#A3A3A3]">
                    {new Date(inq.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm font-medium text-[#F5F5F0] truncate">
                  {inq.subject}
                </p>
                <p className="text-xs text-[#A3A3A3] truncate">
                  {inq.name} · {inq.email}
                </p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7">
            {selected ? (
              <div className="border border-[#262626] bg-[#111111] p-6 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#262626] pb-4">
                  <div>
                    <span className="font-mono-label text-[10px] text-[#315EAA]">
                      {selected.inquiry_type}
                    </span>
                    <h2 className="font-display text-3xl text-[#F5F5F0] mt-1">
                      {selected.subject}
                    </h2>
                    <p className="text-xs text-[#A3A3A3] mt-1">
                      From {selected.name} ({selected.email})
                      {selected.company ? ` · ${selected.company}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateInquiry(selected, { is_read: !selected.is_read })
                      }
                      className="px-3 py-1.5 text-[10px] font-mono-label border border-[#262626]"
                    >
                      Mark {selected.is_read ? "Unread" : "Read"}
                    </button>
                    <select
                      value={selected.status}
                      onChange={(e) =>
                        updateInquiry(selected, {
                          status: e.target.value as ContactInquiry["status"],
                        })
                      }
                      className="bg-[#171717] border border-[#262626] px-2.5 py-1.5 text-xs"
                    >
                      <option value="new">New</option>
                      <option value="in_review">In Review</option>
                      <option value="replied">Replied</option>
                      <option value="archived">Archived</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => deleteInquiry(selected.id)}
                      className="p-1.5 border border-[#262626] text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="text-sm text-[#F5F5F0]/90 leading-relaxed whitespace-pre-line bg-[#171717] p-5 border border-[#262626]">
                  {selected.message}
                </div>

                <div className="space-y-2">
                  <label className="block font-mono-label text-[10px] text-[#A3A3A3]">
                    Internal Admin Notes
                  </label>
                  <textarea
                    rows={3}
                    value={selected.internal_notes}
                    onChange={(e) =>
                      setSelected({ ...selected, internal_notes: e.target.value })
                    }
                    className="w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateInquiry(selected, {
                        internal_notes: selected.internal_notes,
                      })
                    }
                    className="bg-[#315EAA] text-white px-4 py-2 text-xs font-mono-label"
                  >
                    Save Notes
                  </button>
                </div>
              </div>
            ) : (
              <div className="border border-[#262626] bg-[#111111] p-12 text-center text-xs text-[#A3A3A3]">
                Select an inquiry from the inbox to read and manage it.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
