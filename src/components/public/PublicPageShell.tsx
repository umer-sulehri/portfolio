import React, { cache } from "react";
import { getCurrentAdmin, isPreviewModeActive } from "@/lib/auth/session";
import { getPublicPortfolioBundle, type PublicBundle } from "@/lib/db/repository";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { publicEmail } from "@/lib/site/helpers";
import { resolveCvUrl } from "@/lib/site/cv";
import { getSiteContent, lookCss, ventureLink } from "@/lib/site/site-content";

export interface PublicContext {
  bundle: PublicBundle;
  previewMode: boolean;
  cvUrl: string | null;
  email: string;
}

/** Cached per request: metadata and the page share one round of queries. */
export const loadPublicContext = cache(async (): Promise<{
  bundle: PublicBundle;
  previewMode: boolean;
}> => {
  const previewMode = await isPreviewModeActive();
  // The signed-in owner always reads live, so a change saved in the admin shows on the next page load.
  const owner = previewMode || Boolean(await getCurrentAdmin());
  const bundle = await getPublicPortfolioBundle(previewMode, owner);
  return { bundle, previewMode };
});

export async function PublicPageShell({
  children,
}: {
  children: (ctx: PublicContext) => React.ReactNode;
}) {
  const [{ bundle, previewMode }, admin] = await Promise.all([
    loadPublicContext(),
    getCurrentAdmin(),
  ]);

  if (bundle.site.maintenance_mode && !admin) {
    return (
      <div className="ss" style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "1.5rem" }}>
        <div style={{ maxWidth: "32rem", textAlign: "center", display: "grid", gap: "1rem" }}>
          <p className="ss-mono ss-muted">Scheduled update</p>
          <h1 className="ss-h2">{bundle.site.site_name}</h1>
          <p className="ss-muted">This portfolio is being updated. Please check back shortly.</p>
        </div>
      </div>
    );
  }

  const cvUrl = resolveCvUrl(bundle);
  const email = publicEmail(bundle);
  const css = lookCss(getSiteContent(bundle.profile).look);
  const role = bundle.profile.headline.length <= 32 ? bundle.profile.headline : "Portfolio";

  return (
    <div className="ss" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {css ? <style dangerouslySetInnerHTML={{ __html: css }} /> : null}
      <a href="#main-content" className="ss-skip">
        Skip to content
      </a>
      <SiteHeader
        name={bundle.profile.full_name}
        role={role}
        navigation={bundle.navigation}
        cvUrl={cvUrl}
        email={email}
        previewMode={previewMode}
        venture={ventureLink(bundle)}
      />
      <div style={{ flex: 1 }}>{children({ bundle, previewMode, cvUrl, email })}</div>
      <SiteFooter bundle={bundle} cvUrl={cvUrl} email={email} />
    </div>
  );
}
