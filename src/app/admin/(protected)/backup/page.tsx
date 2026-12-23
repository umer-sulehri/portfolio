"use client";

import React, { useState } from "react";
import { Check, Download, Upload } from "lucide-react";

export default function AdminBackupPage() {
  const [restoring, setRestoring] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const handleRestore = async (file: File) => {
    setError("");
    setResult("");
    setRestoring(true);
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const res = await fetch("/api/admin/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(json),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Restore failed");
      } else {
        setResult(
          `Restored ${data.restoredRecords} records across ${data.restoredTables} tables.`
        );
      }
    } catch {
      setError("Invalid backup JSON file.");
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#262626] pb-6">
        <p className="font-mono-label text-[11px] text-[#315EAA]">DATA PORTABILITY</p>
        <h1 className="font-display text-4xl text-[#F5F5F0]">
          Database Backup & Restore
        </h1>
      </div>

      {result ? (
        <div className="border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300 flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{result}</span>
        </div>
      ) : null}

      {error ? (
        <div className="border border-red-500/50 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-[#262626] bg-[#111111] p-7 space-y-4">
          <h2 className="font-display text-2xl">Export Full Snapshot</h2>
          <p className="text-sm text-[#A3A3A3] leading-relaxed">
            Download a complete JSON export of all portfolio tables, profile configuration, projects, timeline, events, media metadata, and SEO settings.
          </p>
          <a
            href="/api/admin/backup"
            className="inline-flex items-center gap-2 bg-[#315EAA] text-white px-5 py-2.5 text-xs font-mono-label"
          >
            <Download className="w-4 h-4" />
            <span>Download JSON Backup</span>
          </a>
        </div>

        <div className="border border-[#262626] bg-[#111111] p-7 space-y-4">
          <h2 className="font-display text-2xl">Restore from Snapshot</h2>
          <p className="text-sm text-[#A3A3A3] leading-relaxed">
            Upload a previously exported JSON snapshot to upsert and restore portfolio records safely.
          </p>
          <label className="inline-flex items-center gap-2 border border-[#262626] bg-[#171717] px-5 py-2.5 text-xs font-mono-label cursor-pointer hover:border-[#315EAA]">
            <Upload className="w-4 h-4" />
            <span>{restoring ? "Restoring..." : "Upload Backup JSON"}</span>
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleRestore(f);
              }}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
