import type { Metadata } from "next";

export const SITE_URL = "https://raghava.world";
export const SITE_NAME = "Raghava";
export const DEFAULT_OG_IMAGE = "/logo-white.svg";

type PageSeo = {
  title: string;
  description: string;
  path: string; // e.g. "/" or "/about"
  keywords?: string; // comma-separated, e.g. "a, b, c"
  image?: string;
};

// Next.js shallow-merges metadata, so openGraph/twitter must be complete per page.
export function buildMetadata({
  title,
  description,
  path,
  keywords,
  image = DEFAULT_OG_IMAGE,
}: PageSeo): Metadata {
  return {
    title: { absolute: title },
    description,
    keywords,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url: path,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      site: "@Raghava",
      creator: "@Raghava",
      title,
      description,
      images: [image],
    },
  };
}

export { getPageMetadata, generatePageMetadata } from "./getPageMetadata";
export type { PageMetadataFallback, GeneratePageMetadataOptions } from "./getPageMetadata";

