import type { Metadata } from "next";
import { BASE_WEBSITE } from "@/config";
import { PagesResponse } from "@/website/types/pages";
import { apiGet } from "@/website/utils/apiGet";

export interface PageMetadataFallback {
  title: string;
  description: string;
  keywords?: string;
  image?: string;
}

export interface GeneratePageMetadataOptions {
  endpoint?: string;
  path?: string;
  type?: "website" | "article";
  fallback: PageMetadataFallback;
}

export async function getPageMetadata({
  endpoint,
  path = "",
  type = "website",
  fallback,
}: GeneratePageMetadataOptions): Promise<Metadata> {
  let res: any = null;

  if (endpoint) {
    try {
      res = await apiGet<any>(endpoint);
    } catch {
      res = null;
    }
  }

  const seo = res?.data?.seoTags;
  const pageData = res?.data;

  const formattedFallbackTitle = fallback.title.includes("Raghava")
    ? fallback.title
    : `${fallback.title} | Raghava`;

  const title =
    seo?.meta_title ||
    (pageData?.title?.main
      ? `${pageData.title.main} | Raghava`
      : typeof pageData?.title === "string"
        ? pageData.title.includes("Raghava")
          ? pageData.title
          : `${pageData.title} | Raghava`
        : formattedFallbackTitle);

  const description =
    seo?.meta_description ||
    pageData?.description?.main ||
    pageData?.description?.short ||
    pageData?.description?.subHeading ||
    fallback.description;

  const keywords = seo?.meta_keywords || fallback.keywords || "";

  const canonicalUrl = (BASE_WEBSITE || "") + path;

  const fallbackImage = fallback.image || (BASE_WEBSITE || "") + "/logo.svg";
  const imageUrl =
    pageData?.files?.desktopImage ||
    pageData?.files?.deskopImage ||
    pageData?.files?.blogImage ||
    pageData?.files?.bgImage ||
    pageData?.files?.desktop_file ||
    fallbackImage;

  const imageAlt = pageData?.alt || formattedFallbackTitle;

  return {
    title,
    description,
    keywords,

    alternates: {
      canonical: canonicalUrl,
    },

    openGraph: {
      type,
      url: canonicalUrl,
      siteName: "Raghava",
      title,
      description,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      site: "@raghavarealty",
      creator: "@raghavarealty",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export const generatePageMetadata = getPageMetadata;
