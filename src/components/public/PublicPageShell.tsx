import React, { cache } from "react";
import { getCurrentAdmin, isPreviewModeActive } from "@/lib/auth/session";
import { getPublicPortfolioBundle, type PublicBundle } from "@/lib/db/repository";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { publicEmail } from "@/lib/site/helpers";
import { resolveCvUrl } from "@/lib/site/cv";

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
  const bundle = await getPublicPortfolioBundle(previewMode);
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
  const role = bundle.profile.headline.length <= 32 ? bundle.profile.headline : "Portfolio";

  return (
    <div className="ss" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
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
      />
      <div style={{ flex: 1 }}>{children({ bundle, previewMode, cvUrl, email })}</div>
      <SiteFooter bundle={bundle} cvUrl={cvUrl} email={email} />
    </div>
  );
}
