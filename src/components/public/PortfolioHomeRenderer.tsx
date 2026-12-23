import React from "react";
import type { PublicBundle } from "@/lib/db/repository";
import { SpecHome } from "@/components/site/SpecHome";

export function PortfolioHomeRenderer({
  bundle,
  cvUrl = null,
  email = "",
}: {
  bundle: PublicBundle;
  cvUrl?: string | null;
  email?: string;
}) {
  return <SpecHome bundle={bundle} cvUrl={cvUrl} email={email} />;
}
