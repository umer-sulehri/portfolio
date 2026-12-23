/**
 * Presentation choices for the public site that are not CMS records.
 * Content itself (projects, experience, skills, events…) lives in the CMS.
 * Every fact here comes from the CV, the brief or a public repository README.
 */
export const presentation = {
  /** Project shown as the in-progress flagship on the homepage. */
  flagshipSlug: "moon-grill",
  /** Project record used for the dedicated Unova section. */
  ventureSlug: "unova",
  /** Organisation whose roles form the "version history" on the homepage. */
  careerOrganization: "DevOnSite",

  /** Parts of the Moon Grill system (source: moongrill-resturant README). */
  flagshipModules: [
    { label: "Website & online orders", note: "guests" },
    { label: "Take an order", note: "cashier" },
    { label: "Kitchen screen", note: "chef" },
    { label: "Stock in / out / waste", note: "stock keeper" },
    { label: "Staff & salaries", note: "HR" },
    { label: "Money in & out, bills", note: "accountant" },
    { label: "Branch settings", note: "owner · manager" },
    { label: "Desktop & Android apps", note: "same live system" },
  ],

  /** Unova services (source: brief + CV). */
  ventureServices: ["UI/UX design", "Web development", "Graphic design", "Brand identity", "SEO", "Social media"],

  /** Static CV fallback in /public, used when no resume is published in the CMS. */
  cvFile: "/cv/Muhammad-Umer-Sulehri-CV.pdf",

  /** Name in Urdu, set in Nastaliq in the hero and footer. */
  nameUrdu: "محمد عمر سلہری",

  /** Screenshots of the live products, used until a cover is uploaded in the CMS. */
  covers: {
    toolscase: "/images/work/toolscase.jpg",
    timetracker: "/images/work/timetracker.jpg",
    kaar4u: "/images/work/kaar4u.jpg",
    silksoul: "/images/work/silksoul.jpg",
    "moon-grill": "/images/work/moon-grill.jpg",
    "cv-builder-pro": "/images/work/cv-builder-pro.jpg",
    "pdf-tools": "/images/work/pdf-tools.jpg",
    "sameday-delivery": "/images/work/sameday-delivery.jpg",
    "devonsite-evaluation": "/images/work/devonsite-evaluation.jpg",
    pixly: "/images/work/pixly.jpg",
    unova: "/images/work/unova.jpg",
  } as Record<string, string>,

  /** Quick facts on the About page (source: CV). */
  glance: [
    { label: "Based in", value: "Lahore, Pakistan" },
    { label: "Now", value: "Project Manager at DevOnSite" },
    { label: "Also", value: "Founder of Unova, a digital agency" },
    { label: "Strongest in", value: "Laravel, PHP, React, Next.js, MySQL and REST APIs" },
    { label: "Delivery", value: "Requirement analysis, sprint planning, scope and stakeholder communication" },
    { label: "Community", value: "GDG Cloud Lahore; Event Management Head for DevFest Lahore 2026" },
    { label: "Languages", value: "English and Urdu" },
    { label: "Open to", value: "Remote roles with international teams" },
  ],

  timezone: "Asia/Karachi",
  timezoneLabel: "UTC+5",
  remoteNote: "Open to remote roles with international teams",
} as const;

export type Presentation = typeof presentation;
