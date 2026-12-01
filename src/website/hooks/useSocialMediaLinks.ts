export interface SocialMediaItem {
  name: string;
  slug: string;
  iconClass: "fb" | "insta" | "li" | "x" | string;
}

export const socialMediaLinksData = [
  {
    slug: "https://www.facebook.com/worldofraghava/",
  },
  {
    slug: "https://www.instagram.com/worldofraghava/",
  },
  {
    slug: "https://www.linkedin.com/company/worldofraghava/",
  },
  {
    slug: "https://x.com/worldofraghava/",
  },
];

export function getSocialMediaDetails(url: string): SocialMediaItem {
  // Clean up any leading slash if present (e.g. "/https://...")
  const cleanUrl = url.startsWith("/") ? url.replace(/^\/+/, "") : url;
  const lower = cleanUrl.toLowerCase();

  switch (true) {
    case lower.includes("facebook") || lower.includes("fb"):
      return {
        name: "Facebook",
        slug: cleanUrl,
        iconClass: "fb",
      };

    case lower.includes("instagram") || lower.includes("insta"):
      return {
        name: "Instagram",
        slug: cleanUrl,
        iconClass: "insta",
      };

    case lower.includes("linkedin"):
      return {
        name: "LinkedIn",
        slug: cleanUrl,
        iconClass: "li",
      };

    case lower.includes("twitter") || lower.includes("x.com"):
      return {
        name: "X",
        slug: cleanUrl,
        iconClass: "x",
      };

    default:
      return {
        name: "Social",
        slug: cleanUrl,
        iconClass: "",
      };
  }
}

export function useSocialMediaLinks(
  links = socialMediaLinksData,
): SocialMediaItem[] {
  return links.map((item) => getSocialMediaDetails(item.slug));
}

export const SocialMediaLinks: SocialMediaItem[] = socialMediaLinksData.map(
  (item) => getSocialMediaDetails(item.slug),
);

export const UseSocialMediaLinks = SocialMediaLinks;

export default useSocialMediaLinks;
