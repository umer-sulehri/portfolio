/**
 * Everything on the public site that is not its own CMS record: section text, order and visibility,
 * the homepage highlights, quick facts, the photo gallery and the colours.
 * Saved from /admin/site into profiles.hero_settings.site, so it needs no extra table.
 * The files in src/content are the defaults for anything not saved yet.
 */
import { communityGallery, type GalleryPhoto } from "@/content/gallery";
import { presentation } from "@/content/presentation";
import type { Profile, Project, SectionSetting } from "@/types/cms";

export const HOME_SECTIONS = ["threads", "flagship", "work", "experience", "venture", "skills", "community", "testimonials", "education", "contact"] as const;
export type HomeKey = (typeof HOME_SECTIONS)[number];

export const PAGE_HEADINGS = ["work", "events", "gallery", "speaking", "about", "who", "story", "principles", "history", "outside", "education", "contact", "timeline", "achievements", "media", "blog"] as const;
export type PageKey = (typeof PAGE_HEADINGS)[number];

export type Heading = { urdu: string; title: string; note: string };
export type HomeSection = Heading & { key: HomeKey; visible: boolean };
export type SitePhoto = GalleryPhoto & { about: "" | "story" | "outside" };
export type Look = {
  defaultMode: "light" | "dark" | "system";
  /** Empty string keeps the built-in colour. */
  accentLight: string;
  accentDark: string;
  lapis: string;
  teal: string;
  mustard: string;
  brick: string;
};

export type SiteContent = {
  /** The short name people type into a search engine. */
  knownAs: string;
  googleVerification: string;
  nameUrdu: string;
  remoteNote: string;
  workButton: string;
  cvButton: string;
  flagshipSlug: string;
  flagshipModules: { label: string; note: string }[];
  ventureSlug: string;
  ventureServices: string[];
  careerOrganization: string;
  workLimit: number;
  glance: { label: string; value: string }[];
  gallery: SitePhoto[];
  home: HomeSection[];
  pages: Record<PageKey, Heading>;
  look: Look;
};

const h = (urdu: string, title: string, note = ""): Heading => ({ urdu, title, note });

const HOME_DEFAULTS: Record<HomeKey, Heading> = {
  threads: h("تانا بانا", "Engineering and delivery, woven together", "I came to project management from the codebase. I can write the spec and read the pull request."),
  flagship: h("تعمیر", "What I'm building now"),
  work: h("کام", "Products you can open right now", "Marketplaces, SaaS and online stores. Each has a short case study with the problem, my part and the stack."),
  experience: h("سفر", "From developer to project manager", "DevOnSite promoted me after two and a half years of full-stack work. The code background is why I am useful as a PM."),
  venture: h("آغاز", ""),
  skills: h("ہنر", "The tools of the craft", "Engineering, cloud and delivery, grouped by where each one earns its place."),
  community: h("برادری", "Rooms full of people building", "Workshops and builder days I helped organise with GDG Cloud Lahore in 2026."),
  testimonials: h("رائے", "What people say"),
  education: h("تعلیم", "Education"),
  contact: h("رابطہ", "Hiring for a remote team, or have a project in mind?"),
};

const PAGE_DEFAULTS: Record<PageKey, Heading> = {
  work: h("کام", "Products I've built and shipped", "Each entry says what the product does, what my part was, and the stack. Open one for the full case study."),
  events: h("برادری", "Building the Lahore developer community", "Outside client work I help organise developer events in Lahore, mostly on logistics and event-day operations."),
  gallery: h("یادیں", "From the workshops", "Build with AI sessions and AI Seekho Builder's Day, organised with GDG Cloud Lahore in 2026."),
  speaking: h("گفتگو", "Talks and sessions"),
  about: h("تعارف", "Close to the code, accountable for delivery"),
  who: h("", "Who is Umer Sulehri?", "Umer Sulehri, full name Muhammad Umer Sulehri, is a software engineer and project manager from Lahore, Pakistan. Umer is Project Manager at DevOnSite, after working there as a full-stack developer, and the founder of Unova, a digital agency. Most of the projects here use Laravel, React and Next.js. Umer also helps organise developer events with GDG Cloud Lahore, and was Event Management Head for DevFest Lahore 2026."),
  story: h("کہانی", "How I got here"),
  principles: h("اصول", "How I run projects"),
  history: h("سفر", "Full history"),
  outside: h("برادری", "Outside client work", "I help organise developer events with GDG Cloud Lahore: volunteers, check-in and everything that has to go right on the day."),
  education: h("تعلیم", "Education"),
  contact: h("رابطہ", "Tell me what you are building", "Start a conversation about a project or collaboration."),
  timeline: h("", "My Journey", "Education, career, products, and community milestones."),
  achievements: h("", "Highlights", "Selected professional and community highlights."),
  media: h("", "Behind the Scenes", "A visual collection of selected moments."),
  blog: h("", "Notes & Insights", "Articles and notes on engineering and technology."),
};

const ABOUT_PHOTOS: Record<string, SitePhoto["about"]> = {
  "/images/community/build-with-ai-4.jpg": "story",
  "/images/community/ai-seekho.jpg": "outside",
};

export const DEFAULT_SITE_CONTENT: SiteContent = {
  knownAs: "Umer Sulehri",
  googleVerification: "",
  nameUrdu: presentation.nameUrdu,
  remoteNote: presentation.remoteNote,
  workButton: "See my work",
  cvButton: "Download CV",
  flagshipSlug: presentation.flagshipSlug,
  flagshipModules: presentation.flagshipModules.map((m) => ({ ...m })),
  ventureSlug: presentation.ventureSlug,
  ventureServices: [...presentation.ventureServices],
  careerOrganization: presentation.careerOrganization,
  workLimit: 5,
  glance: presentation.glance.map((g) => ({ ...g })),
  gallery: communityGallery.map((p) => ({ ...p, about: ABOUT_PHOTOS[p.src] ?? "" })),
  home: HOME_SECTIONS.map((key) => ({ key, visible: true, ...HOME_DEFAULTS[key] })),
  pages: PAGE_DEFAULTS,
  look: { defaultMode: "light", accentLight: "", accentDark: "", lapis: "", teal: "", mustard: "", brick: "" },
};

type Raw = Record<string, unknown>;
const obj = (v: unknown): Raw => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : {});
const text = (v: unknown, fallback: string, max = 600): string =>
  typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max) : fallback;
/** For text the layout cannot do without: blank falls back to the default. */
const required = (v: unknown, fallback: string, max?: number): string => text(v, fallback, max) || fallback;
const list = <T,>(v: unknown, fallback: T[], max: number, map: (item: unknown) => T | null): T[] =>
  Array.isArray(v) ? v.slice(0, max).map(map).filter((x): x is T => x !== null) : fallback;
const hex = (v: unknown): string => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : "");
const heading = (raw: unknown, d: Heading): Heading => {
  const r = obj(raw);
  return { urdu: text(r.urdu, d.urdu, 60), title: required(r.title, d.title, 160), note: text(r.note, d.note) };
};
/** Accepts the bare code or the whole <meta> tag that Google Search Console gives. */
const verification = (v: unknown): string => {
  if (typeof v !== "string") return "";
  const code = v.match(/content=["']([^"']+)["']/)?.[1] ?? v.trim();
  return /^[\w-]{20,100}$/.test(code) ? code : "";
};
const size = (v: unknown): number => (typeof v === "number" && v > 0 && v < 20000 ? Math.round(v) : 0);

/** Accepts anything and always returns a complete, safe record: used on save and on read. */
export function normalizeSiteContent(input: unknown): SiteContent {
  const r = obj(input);
  const d = DEFAULT_SITE_CONTENT;
  const look = obj(r.look);
  const pages = obj(r.pages);

  const saved = list<HomeSection>(r.home, d.home, 50, (item) => {
    const s = obj(item);
    const base = d.home.find((x) => x.key === s.key);
    return base ? { key: base.key, visible: s.visible !== false, ...heading(s, base) } : null;
  }).filter((s, i, all) => all.findIndex((x) => x.key === s.key) === i);

  return {
    knownAs: required(r.knownAs, d.knownAs, 80),
    googleVerification: verification(r.googleVerification),
    nameUrdu: text(r.nameUrdu, d.nameUrdu, 80),
    remoteNote: text(r.remoteNote, d.remoteNote, 160),
    workButton: required(r.workButton, d.workButton, 40),
    cvButton: required(r.cvButton, d.cvButton, 40),
    flagshipSlug: text(r.flagshipSlug, d.flagshipSlug, 120),
    flagshipModules: list(r.flagshipModules, d.flagshipModules, 12, (m) => {
      const label = text(obj(m).label, "", 60);
      return label ? { label, note: text(obj(m).note, "", 60) } : null;
    }),
    ventureSlug: text(r.ventureSlug, d.ventureSlug, 120),
    ventureServices: list(r.ventureServices, d.ventureServices, 12, (s) => text(s, "", 60) || null),
    careerOrganization: text(r.careerOrganization, d.careerOrganization, 120),
    workLimit: typeof r.workLimit === "number" ? Math.min(8, Math.max(1, Math.round(r.workLimit))) : d.workLimit,
    glance: list(r.glance, d.glance, 16, (g) => {
      const label = text(obj(g).label, "", 40);
      const value = text(obj(g).value, "", 240);
      return label && value ? { label, value } : null;
    }),
    gallery: list<SitePhoto>(r.gallery, d.gallery, 24, (p) => {
      const o = obj(p);
      const src = text(o.src, "", 600);
      if (!/^(\/(?!\/)|https:\/\/)/.test(src)) return null;
      const title = text(o.title, "", 120);
      return {
        src,
        width: size(o.width) || 1200,
        height: size(o.height) || 800,
        title,
        detail: text(o.detail, "", 160),
        alt: text(o.alt, "", 240) || title || "Event photo",
        about: o.about === "story" || o.about === "outside" ? o.about : "",
      };
    }).filter((p, i, all) => all.findIndex((x) => x.src === p.src) === i),
    // Sections added to the code later appear at the end until they are placed.
    home: [...saved, ...d.home.filter((s) => !saved.some((x) => x.key === s.key))],
    pages: Object.fromEntries(PAGE_HEADINGS.map((k) => [k, heading(pages[k], d.pages[k])])) as Record<PageKey, Heading>,
    look: {
      defaultMode: look.defaultMode === "dark" || look.defaultMode === "system" ? look.defaultMode : "light",
      accentLight: hex(look.accentLight),
      accentDark: hex(look.accentDark),
      lapis: hex(look.lapis),
      teal: hex(look.teal),
      mustard: hex(look.mustard),
      brick: hex(look.brick),
    },
  };
}

export function getSiteContent(profile: Pick<Profile, "hero_settings">): SiteContent {
  return normalizeSiteContent(profile.hero_settings?.site);
}

/** The owner's company site, from the project chosen in Homepage & Site. */
export function ventureLink(bundle: { profile: Pick<Profile, "hero_settings">; projects: Project[] }): { title: string; url: string } | null {
  const slug = getSiteContent(bundle.profile).ventureSlug;
  const project = bundle.projects.find((p) => p.slug === slug && p.status === "published");
  return project?.live_url ? { title: project.title, url: project.live_url } : null;
}

/** Timeline, media and blog still use the older section component: give it the edited heading. */
export function pageSection(bundle: { profile: Pick<Profile, "hero_settings">; sections: SectionSetting[] }, key: "timeline" | "achievements" | "media" | "blog"): SectionSetting | undefined {
  const row = bundle.sections.find((s) => s.section_key === key);
  const { title, note } = getSiteContent(bundle.profile).pages[key];
  return row && { ...row, title, description: note };
}

/** WCAG contrast ratio between two #rrggbb colours. */
export function contrast(a: string, b: string): number {
  const lum = (c: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const v = parseInt(c.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const onColour = (c: string) => (contrast(c, "#ffffff") >= contrast(c, "#111a33") ? "#ffffff" : "#111a33");

/** CSS overrides for the colours changed in the admin. Values are validated hex, so this is safe to inline. */
export function lookCss(look: Look): string {
  const tiles = (["lapis", "teal", "mustard", "brick"] as const).filter((k) => look[k]).map((k) => `--tile-${k}:${look[k]};`).join("");
  const accent = (c: string) => (c ? `--ss-accent:${c};--ss-accent-text:${c};--ss-on-accent:${onColour(c)};` : "");
  const light = tiles + accent(look.accentLight);
  const dark = tiles + accent(look.accentDark);
  return (light ? `html .ss{${light}}` : "") + (dark ? `html[data-ss-theme="dark"] .ss{${dark}}` : "");
}
