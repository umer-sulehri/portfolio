import Link from "next/link";
import type { PublicBundle } from "@/lib/db/repository";
import { getSiteContent, ventureLink } from "@/lib/site/site-content";
import { siteLinks } from "@/lib/site/helpers";
import { Urdu } from "./Urdu";

export function SiteFooter({ bundle, cvUrl, email }: { bundle: PublicBundle; cvUrl: string | null; email: string }) {
  const { site, profile, navigation, socials } = bundle;
  const content = getSiteContent(profile);
  const links = siteLinks(navigation).filter((n, i, all) => !n.href.startsWith("/#") && all.findIndex((m) => m.href === n.href) === i);
  const elsewhere = socials.filter((s) => s.is_enabled && s.show_in_footer).sort((a, b) => a.sort_order - b.sort_order);

  const venture = ventureLink(bundle);

  return (
    <footer className="ss-footer">
      <svg className="ss-arcade" aria-hidden="true">
        <defs>
          <pattern id="ss-arcade" width="72" height="56" patternUnits="userSpaceOnUse">
            <path d="M0 0H72V56H66V36A10 10 0 0 0 58 22A12 12 0 0 0 46 12Q39 10 36 4Q33 10 26 12A12 12 0 0 0 14 22A10 10 0 0 0 6 36V56H0Z" />
          </pattern>
        </defs>
        <rect width="100%" height="56" fill="url(#ss-arcade)" />
      </svg>
      <div className="ss-wrap">
        <div className="ss-footer-grid">
          <div>
            <Urdu className="ss-footer-urdu">{content.nameUrdu}</Urdu>
            <p className="ss-footer-name">{profile.full_name}</p>
            <p>{site.footer_text}</p>
          </div>
          <div>
            <h2>Pages</h2>
            <ul>
              {links.map((n) => (
                <li key={n.id}>
                  <Link href={n.href}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Elsewhere</h2>
            <ul>
              {venture ? (
                <li>
                  <a href={venture.url} target="_blank" rel="noopener">
                    {venture.title}
                  </a>
                </li>
              ) : null}
              {elsewhere.map((s) => (
                <li key={s.id}>
                  <a href={s.url} target="_blank" rel="noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
              {email ? (
                <li>
                  <a href={`mailto:${email}`}>Email</a>
                </li>
              ) : null}
              {cvUrl ? (
                <li>
                  <a href={cvUrl} download>
                    Download CV
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>
        <div className="ss-footer-base">
          <span>{site.footer_copyright}</span>
          <span>{content.remoteNote}</span>
        </div>
      </div>
    </footer>
  );
}
