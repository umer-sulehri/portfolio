"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Urdu } from "@/components/site/Urdu";
import type { Heading } from "@/lib/site/site-content";
import type {
  Profile,
  SiteSettings,
  SocialLink,
} from "@/types/cms";

export function ContactSection({
  profile,
  site,
  socials,
  heading,
}: {
  profile: Profile;
  site: SiteSettings;
  socials: SocialLink[];
  heading: Heading;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [inquiryType, setInquiryType] = useState("engineering");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState(""); // Honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const contactSocials = socials.filter((s) => s.is_enabled && s.show_in_contact);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          company,
          inquiry_type: inquiryType,
          subject,
          message,
          website_url: websiteUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send inquiry right now.");
      } else {
        setSent(true);
        setName("");
        setEmail("");
        setCompany("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setError("Network error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="ss-page-head"
    >
      <div className="editorial-container">
        <Urdu className="ss-page-urdu">{heading.urdu}</Urdu>
        <h1 className="ss-display">{heading.title}</h1>
        {heading.note ? <p className="ss-lead">{heading.note}</p> : null}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mt-12">
          <div className="lg:col-span-5 space-y-6">
            <div
              className="border hairline-border bg-[var(--bg)] p-7 space-y-5"
              style={{ borderRadius: "var(--radius-base)" }}
            >
              <div>
                <p className="font-mono-label text-[10px] text-[var(--muted)]">
                  Location
                </p>
                <p className="text-base text-[var(--ink)] mt-1">
                  {profile.location}
                </p>
              </div>

              {profile.availability_status !== "hidden" ? (
                <div>
                  <p className="font-mono-label text-[10px] text-[var(--muted)]">
                    Availability
                  </p>
                  <p className="text-sm text-[var(--ink)]/90 mt-1">
                    {profile.availability_text}
                  </p>
                </div>
              ) : null}

              {site.show_email_public && site.public_contact_email ? (
                <div>
                  <p className="font-mono-label text-[10px] text-[var(--muted)]">
                    Direct Email
                  </p>
                  <a
                    href={`mailto:${site.public_contact_email}`}
                    className="text-base text-[var(--accent)] hover:underline mt-1 inline-block"
                  >
                    {site.public_contact_email}
                  </a>
                </div>
              ) : null}

              <div className="pt-2 border-t hairline-border space-y-2.5">
                <p className="font-mono-label text-[10px] text-[var(--muted)]">
                  Profiles
                </p>
                <div className="flex flex-col gap-2">
                  {contactSocials.map((s) => (
                    <a
                      key={s.id}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-between border hairline-border px-4 py-2.5 text-sm text-[var(--ink)] hover:border-[var(--accent)] transition-colors"
                    >
                      <span>{s.label}</span>
                      <span className="font-mono-label text-xs text-[var(--muted)]">
                        ↗
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="border hairline-border bg-[var(--bg)] p-7 sm:p-10 space-y-5"
              style={{ borderRadius: "var(--radius-base)" }}
            >
              {sent ? (
                <div className="border border-emerald-500/40 bg-emerald-500/10 p-6 space-y-3">
                  <div className="flex items-center gap-2 text-[var(--ss-ok)] font-medium">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Inquiry Received</span>
                  </div>
                  <p className="text-sm text-[var(--muted)]">
                    Thank you for reaching out. Your message has been stored securely and will be reviewed shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="text-xs font-mono-label text-[var(--ink)] underline"
                  >
                    Send another message
                  </button>
                </div>
              ) : null}

              {error ? (
                <div className="border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm text-[var(--ss-danger)]">
                  {error}
                </div>
              ) : null}

              {/* Honeypot field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website_url">Website</label>
                <input
                  id="website_url"
                  name="website_url"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-name"
                    className="block font-mono-label text-[10px] text-[var(--muted)]"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full border hairline-border bg-[var(--surface)] px-4 py-3 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-email"
                    className="block font-mono-label text-[10px] text-[var(--muted)]"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full border hairline-border bg-[var(--surface)] px-4 py-3 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-company"
                    className="block font-mono-label text-[10px] text-[var(--muted)]"
                  >
                    Organization / Company
                  </label>
                  <input
                    id="contact-company"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Optional"
                    className="w-full border hairline-border bg-[var(--surface)] px-4 py-3 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-type"
                    className="block font-mono-label text-[10px] text-[var(--muted)]"
                  >
                    Inquiry Category
                  </label>
                  <select
                    id="contact-type"
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value)}
                    className="w-full border hairline-border bg-[var(--surface)] px-4 py-3 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                  >
                    <option value="engineering">Software Engineering</option>
                    <option value="project_management">Project Management / Leadership</option>
                    <option value="freelance">Product / Agency (Unova)</option>
                    <option value="job_opportunity">Career / Role Opportunity</option>
                    <option value="speaking">Speaking / Workshop Invitation</option>
                    <option value="community_partnership">Community Partnership</option>
                    <option value="collaboration">Collaboration</option>
                    <option value="general">General Inquiry</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-subject"
                  className="block font-mono-label text-[10px] text-[var(--muted)]"
                >
                  Subject *
                </label>
                <input
                  id="contact-subject"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="What would you like to discuss?"
                  className="w-full border hairline-border bg-[var(--surface)] px-4 py-3 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-message"
                  className="block font-mono-label text-[10px] text-[var(--muted)]"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share project scope, timeline, or collaboration details..."
                  className="w-full border hairline-border bg-[var(--surface)] px-4 py-3 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 text-xs font-mono-label bg-[var(--ink)] text-[var(--bg)] hover:bg-[var(--accent)] hover:text-white transition-colors disabled:opacity-50"
                style={{ borderRadius: "var(--radius-base)" }}
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? "Sending..." : "Send Inquiry"}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
