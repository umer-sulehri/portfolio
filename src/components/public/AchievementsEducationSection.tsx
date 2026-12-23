import React from "react";
import { Award, GraduationCap, ExternalLink } from "lucide-react";
import { RevealBlock, SectionHeader } from "./EditorialMotion";
import type {
  Achievement,
  Certification,
  Education,
  SectionSetting,
} from "@/types/cms";

export function AchievementsSection({
  achievements,
  section,
  limit,
}: {
  achievements: Achievement[];
  section?: SectionSetting;
  limit?: number;
}) {
  const list =
    typeof limit === "number" ? achievements.slice(0, limit) : achievements;

  return (
    <section
      id="achievements"
      className="border-b hairline-border py-20 md:py-28 bg-[var(--bg)]"
    >
      <div className="editorial-container">
        <RevealBlock>
          <SectionHeader
            eyebrow={section?.subtitle || "08 / ACHIEVEMENTS"}
            title={section?.title || "Verified Milestones & Recognition"}
            description={section?.description}
            ctaLabel={section?.cta_label}
            ctaUrl={section?.cta_url}
          />
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {list.map((ach, idx) => (
            <RevealBlock key={ach.id} delay={Math.min(idx * 0.03, 0.2)}>
              <div
                className="h-full border hairline-border bg-[var(--surface)]/45 p-6 flex flex-col justify-between gap-4"
                style={{ borderRadius: "var(--radius-base)" }}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-mono-label">
                    <span className="text-[var(--accent)]">
                      0{idx + 1} · {ach.category}
                    </span>
                    <span className="text-[var(--muted)]">
                      {ach.display_date || ach.achieved_date}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl text-[var(--ink)]">
                    {ach.title}
                  </h3>
                  {ach.organization ? (
                    <p className="text-xs font-mono-label text-[var(--muted)]">
                      {ach.organization}
                    </p>
                  ) : null}
                  <p className="text-sm text-[var(--muted)] leading-relaxed">
                    {ach.description}
                  </p>
                </div>

                {ach.verification_url ? (
                  <a
                    href={ach.verification_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-mono-label text-[var(--ink)] hover:text-[var(--accent)]"
                  >
                    <span>Verify / View Reference</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : null}
              </div>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}

export function EducationCertificationsSection({
  education,
  certifications,
  section,
}: {
  education: Education[];
  certifications: Certification[];
  section?: SectionSetting;
}) {
  return (
    <section
      id="education"
      className="border-b hairline-border py-20 md:py-28 bg-[var(--surface)]/45"
    >
      <div className="editorial-container">
        <RevealBlock>
          <SectionHeader
            eyebrow={section?.subtitle || "09 / CREDENTIALS"}
            title={section?.title || "Education & Certifications"}
            description={section?.description}
          />
        </RevealBlock>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center gap-2 font-mono-label text-xs text-[var(--muted)]">
              <GraduationCap className="w-4 h-4 text-[var(--accent)]" />
              <span>Academic Education</span>
            </div>
            {education.map((edu) => (
              <RevealBlock key={edu.id}>
                <div
                  className="border hairline-border bg-[var(--bg)] p-6 sm:p-8 space-y-3"
                  style={{ borderRadius: "var(--radius-base)" }}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono-label text-[var(--accent)]">
                    <span>
                      {edu.start_date} — {edu.is_current ? "Present" : edu.end_date}
                    </span>
                    {edu.grade_or_status ? (
                      <span className="text-[var(--muted)]">
                        {edu.grade_or_status}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="font-display text-3xl text-[var(--ink)]">
                    {edu.degree} {edu.field_of_study ? `in ${edu.field_of_study}` : ""}
                  </h3>
                  <p className="text-sm font-medium text-[var(--ink)]/85">
                    {edu.institution}
                  </p>
                  {edu.supervisor ? (
                    <p className="text-xs font-mono-label text-[var(--muted)]">
                      Academic Supervision: {edu.supervisor}
                    </p>
                  ) : null}
                  <p className="text-sm text-[var(--muted)] leading-relaxed">
                    {edu.description}
                  </p>
                </div>
              </RevealBlock>
            ))}
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center gap-2 font-mono-label text-xs text-[var(--muted)]">
              <Award className="w-4 h-4 text-[var(--accent)]" />
              <span>Certifications</span>
            </div>
            {certifications.map((cert) => (
              <RevealBlock key={cert.id}>
                <div
                  className="border hairline-border bg-[var(--bg)] p-6 sm:p-8 space-y-3"
                  style={{ borderRadius: "var(--radius-base)" }}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono-label text-[var(--accent)]">
                    <span>{cert.issuer}</span>
                    {cert.issue_date ? (
                      <span className="text-[var(--muted)]">{cert.issue_date}</span>
                    ) : null}
                  </div>
                  <h3 className="font-display text-3xl text-[var(--ink)]">
                    {cert.title}
                  </h3>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">
                    {cert.description}
                  </p>
                  {cert.credential_id ? (
                    <p className="text-xs font-mono-label text-[var(--muted)]">
                      Credential ID: {cert.credential_id}
                    </p>
                  ) : null}
                  <div className="flex flex-wrap gap-4 pt-1">
                    {cert.credential_url ? (
                      <a
                        href={cert.credential_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-mono-label text-[var(--ink)] hover:text-[var(--accent)]"
                      >
                        <span>Verify Credential</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : null}
                    {cert.certificate_pdf_url ? (
                      <a
                        href={cert.certificate_pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-mono-label text-[var(--accent)] hover:underline"
                      >
                        View PDF Certificate ↗
                      </a>
                    ) : null}
                  </div>
                </div>
              </RevealBlock>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
