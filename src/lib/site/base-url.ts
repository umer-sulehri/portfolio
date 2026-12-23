/** Public address of the site: CMS setting, then env, then Vercel's own production domain. */
export function resolveBaseUrl(canonical?: string | null): string {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return (
    canonical ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    (vercel ? `https://${vercel}` : "http://localhost:3000")
  ).replace(/\/$/, "");
}
