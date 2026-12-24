import { resolveBaseUrl } from "@/lib/site/base-url";
import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, JetBrains_Mono, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";
import "./spec.css";
import { getPublicPortfolioBundle } from "@/lib/db/repository";
import { getSiteContent } from "@/lib/site/site-content";
import { MotionProvider } from "@/components/providers/MotionProvider";

export const dynamic = "force-dynamic";

const fontDisplay = Bricolage_Grotesque({ subsets: ["latin"], variable: "--ss-font-display", display: "swap" });
const fontSans = Geist({ subsets: ["latin"], variable: "--ss-font-sans", display: "swap" });
const fontMono = JetBrains_Mono({ subsets: ["latin"], variable: "--ss-font-mono", display: "swap", weight: ["400", "500"] });
const fontUrdu = Noto_Nastaliq_Urdu({ subsets: ["arabic"], variable: "--ss-font-urdu", display: "swap" });

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F5F0" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1122" },
  ],
};

const SEO_KEYWORDS = [
  "Technical Project Manager",
  "Full-Stack Developer",
  "Laravel Developer",
  "React Developer",
  "Next.js Developer",
  "Software Engineer",
  "Remote Technical Project Manager",
  "Muhammad Umer Sulehri",
  "Lahore",
  "Pakistan",
];

// Runs before paint: applies the saved colour scheme (the admin picks the default) and enables reveal animations.
const prePaintScript = (mode: "light" | "dark" | "system") => `(function(){try{var d=document.documentElement;var t=localStorage.getItem("ss-theme");if(t!=="light"&&t!=="dark"){t="${mode}"}if(t==="system"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}d.setAttribute("data-ss-theme",t);if(!matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("ss-motion")}}catch(e){}})();`;

export async function generateMetadata(): Promise<Metadata> {
  try {
    const { site } = await getPublicPortfolioBundle();
    const baseUrl = resolveBaseUrl(site.canonical_base_url);
    return {
      metadataBase: new URL(baseUrl),
      title: {
        default: site.seo_default_title || site.site_name,
        template: `%s · ${site.site_name}`,
      },
      description: site.seo_default_description || site.site_tagline,
      applicationName: site.site_name,
      keywords: SEO_KEYWORDS,
      authors: [{ name: "Muhammad Umer Sulehri" }],
      creator: "Muhammad Umer Sulehri",
      alternates: { canonical: "/" },
      twitter: { card: "summary_large_image" },
      robots: site.robots_index
        ? { index: true, follow: true }
        : { index: false, follow: false },
      openGraph: {
        title: site.seo_default_title || site.site_name,
        description: site.seo_default_description || site.site_tagline,
        images: site.seo_default_og_image ? [site.seo_default_og_image] : undefined,
        type: "website",
        siteName: site.site_name,
        locale: "en_US",
      },
      icons: site.favicon_url ? { icon: site.favicon_url } : undefined,
    };
  } catch {
    return {
      title: "Muhammad Umer Sulehri — Technical Project Manager & Full-Stack Developer",
      description:
        "Technical Project Manager and Full-Stack Developer (Laravel, React, Next.js), open to remote work.",
      keywords: SEO_KEYWORDS,
    };
  }
}

function mapDisplayFont(name: string): string {
  if (name === "Playfair Display")
    return '"Playfair Display", Georgia, serif';
  if (name === "Cormorant Garamond")
    return '"Cormorant Garamond", Georgia, serif';
  if (name === "Inter") return '"Inter", system-ui, sans-serif';
  return '"Instrument Serif", Georgia, "Times New Roman", serif';
}

function mapSansFont(name: string): string {
  if (name === "Manrope") return '"Manrope", system-ui, sans-serif';
  return '"Inter", system-ui, -apple-system, sans-serif';
}

function mapRadius(radius: string): string {
  if (radius === "subtle") return "4px";
  if (radius === "rounded") return "12px";
  if (radius === "pill") return "24px";
  return "0px";
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let theme;
  let site;
  let defaultMode: "light" | "dark" | "system" = "light";
  try {
    const bundle = await getPublicPortfolioBundle();
    ({ theme, site } = bundle);
    defaultMode = getSiteContent(bundle.profile).look.defaultMode;
  } catch {
    theme = null;
    site = null;
  }

  const cssVars = {
    "--bg": theme?.bg_color || "#080808",
    "--surface": theme?.surface_color || "#171717",
    "--ink": theme?.text_primary || "#F5F5F0",
    "--muted": theme?.text_secondary || "#A3A3A3",
    "--accent": theme?.accent_color || "#52C878",
    "--line": theme?.border_color || "#262626",
    "--radius-base": mapRadius(theme?.border_radius || "sharp"),
    "--container-max": theme?.container_max_width || "1380px",
    "--font-display": mapDisplayFont(theme?.font_display || "Instrument Serif"),
    "--font-sans": mapSansFont(theme?.font_sans || "Inter"),
  } as React.CSSProperties;

  return (
    <html
      lang="en"
      style={cssVars}
      data-theme-mode={theme?.mode || "dark"}
      className={`${fontDisplay.variable} ${fontSans.variable} ${fontMono.variable} ${fontUrdu.variable}`}
      suppressHydrationWarning
    >
      <body>
        {/* Kept out of <head>: Netlify injects a comment there, which breaks hydration of anything React renders in it. */}
        <script dangerouslySetInnerHTML={{ __html: prePaintScript(defaultMode) }} />
        <MotionProvider
          defaultEnabled={site?.motion_enabled_default ?? true}
          animationSpeed={theme?.animation_speed || "subtle"}
        >
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
