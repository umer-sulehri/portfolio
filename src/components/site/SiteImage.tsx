import Image, { type ImageProps } from "next/image";

/** Hosts in next.config remotePatterns. An image pasted from anywhere else is shown as it is, instead of breaking the page. */
const OPTIMISED = /^https:\/\/([a-z0-9-]+\.supabase\.co|images\.unsplash\.com|i\.ytimg\.com|vumbnail\.com)\//i;

export default function SiteImage(props: ImageProps) {
  const { src } = props;
  const external = typeof src === "string" && !src.startsWith("/") && !OPTIMISED.test(src);
  return <Image {...props} alt={props.alt} unoptimized={external || props.unoptimized} />;
}
