import type { CSSProperties, ReactNode } from "react";

/** The admin uses the site's self-hosted fonts, so it never waits for an outside server. */
const fonts = {
  "--font-display": "var(--ss-font-display), system-ui, sans-serif",
  "--font-sans": "var(--ss-font-sans), system-ui, sans-serif",
  "--font-mono": "var(--ss-font-mono), ui-monospace, monospace",
  fontFamily: "var(--ss-font-sans), system-ui, sans-serif",
} as CSSProperties;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div style={fonts}>{children}</div>;
}
