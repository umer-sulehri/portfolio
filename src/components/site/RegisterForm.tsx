"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";

export function RegisterForm({ eventId, ownerName }: { eventId: string; ownerName: string }) {
  const key = `event-request:${eventId}`;
  const [link, setLink] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // Coming back on the same device: show the request instead of an empty form.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(key) ?? "";
      if (/^\/events\/[\w-]+\/request\/[\w-]+$/.test(saved)) setLink(saved);
    } catch {
      /* storage unavailable */
    }
  }, [key]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/public/events/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, event_id: eventId }),
      });
      const body = await res.json();
      if (!res.ok) setError(body.error || "Your registration could not be sent. Please try again.");
      else if (body.link) {
        setLink(body.link);
        try {
          localStorage.setItem(key, body.link);
        } catch {
          /* storage unavailable */
        }
      }
    } catch {
      setError("No connection. Please check your internet and try again.");
    } finally {
      setSending(false);
    }
  };

  if (link) {
    return (
      <div className="ss-register-done" role="status">
        <h3 className="ss-h3">Your request is in</h3>
        <p>{ownerName} approves each registration. Open this link later to see the decision, and save it if you use another device.</p>
        <Link className="ss-btn ss-btn-primary" href={link}>
          See my request <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <button type="button" className="ss-link" onClick={() => setLink("")}>
          Register someone else
        </button>
      </div>
    );
  }

  return (
    <form className="ss-form" onSubmit={submit}>
      <label>
        <span>Full name</span>
        <input name="name" required minLength={2} maxLength={120} autoComplete="name" />
      </label>
      <label>
        <span>Email</span>
        <input name="email" type="email" required maxLength={160} autoComplete="email" />
      </label>
      <label>
        <span>Phone or WhatsApp (optional)</span>
        <input name="phone" type="tel" maxLength={30} autoComplete="tel" />
      </label>
      <label>
        <span>University or company (optional)</span>
        <input name="organization" maxLength={120} autoComplete="organization" />
      </label>
      <label>
        <span>Anything we should know (optional)</span>
        <textarea name="note" rows={3} maxLength={1000} />
      </label>
      <input className="ss-sr" name="website_url" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {error ? (
        <p className="ss-form-error" role="alert">
          {error}
        </p>
      ) : null}
      <button className="ss-btn ss-btn-primary" type="submit" disabled={sending}>
        {sending ? "Sending" : "Request a seat"} <ArrowRight size={16} aria-hidden="true" />
      </button>
      <p className="ss-form-note">Your details are only used to review your registration and contact you about this event. They are never shown on this site.</p>
    </form>
  );
}
