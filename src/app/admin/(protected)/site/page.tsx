import { SiteContentEditor } from "@/components/admin/SiteContentEditor";

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return <SiteContentEditor key={tab ?? "home"} initialTab={tab} />;
}
