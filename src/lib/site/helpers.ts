import type { PublicBundle } from "@/lib/db/repository";
import type { Experience, NavigationItem, Project } from "@/types/cms";
import { presentation } from "@/content/presentation";

/** "Jul 2023 — Feb 2026" / "Feb 2026 — present" */
export function period(start: string, end: string, current: boolean): string {
  if (current) return `${start} — present`;
  if (!end || end === start) return start;
  return `${start} — ${end}`;
}

export function experiencePeriod(item: Experience): string {
  return period(item.start_date, item.end_date, item.is_current);
}

/** Two-digit index: 1 → "01" */
export function idx(n: number): string {
  return String(n).padStart(2, "0");
}

export function isInProgress(project: Project): boolean {
  return /progress/i.test(project.duration);
}

export function projectStatus(project: Project): { label: string; tone: "live" | "progress" | "done" } {
  if (isInProgress(project)) return { label: "In progress", tone: "progress" };
  if (/live/i.test(project.duration) || project.live_url) return { label: "Live", tone: "live" };
  return { label: project.duration || "Delivered", tone: "done" };
}

export function hostOf(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function isTraining(title: string): boolean {
  return /training|bootcamp|workshop/i.test(title);
}

export function publicEmail(bundle: PublicBundle): string {
  if (!bundle.site.show_email_public) return "";
  return bundle.site.public_contact_email || bundle.profile.email || "";
}

export function socialUrl(bundle: PublicBundle, platform: string): string | undefined {
  return bundle.socials.find((s) => s.is_enabled && s.platform.toLowerCase() === platform.toLowerCase())?.url;
}


export function projectCover(project: Project): string {
  return project.cover_image_url || presentation.covers[project.slug] || "";
}

/** CMS navigation stores bare section anchors, which only work on the homepage. Send each to its real page. */
const ANCHOR_ROUTES: Record<string, string> = {
  "#about": "/about",
  "#projects": "/work",
  "#work": "/work",
  "#events": "/events",
  "#contact": "/contact",
};

export function navHref(href: string): string {
  if (!href.startsWith("#")) return href;
  return ANCHOR_ROUTES[href] ?? `/${href}`;
}

/** Site pages only: external profiles live in the footer's own column. */
export function siteLinks(items: NavigationItem[]): NavigationItem[] {
  return items
    .filter((n) => n.is_enabled && !/^(https?:|mailto:)/.test(n.href) && n.href !== "/")
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((n) => ({ ...n, href: navHref(n.href) }));
}
