import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/website/utils/seo";
import { Suspense } from "react";
import SmoothScroll from "@/src/website/components/SmoothScroll";
import { fontVariables } from "@/website/fonts/fonts";
import Header from "@/website/components/common/header/Header";
import Popup from "@/website/components/Popup";
// import WebsiteLoader from "@/website/components/WebsiteLoader";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: "Raghava Developer",
  authors: [{ name: SITE_NAME }],
  robots: { index: true, follow: true },
  other: {
    distribution: "Global",
    Language: "English",
    "doc-type": "Public",
    googlebot: "all, index, follow",
    YahooSeeker: "all, index, follow",
    msnbot: "all, index, follow",
    HandheldFriendly: "true",
    "revisit-after": "7 days",
    rating: "safe for kids",
    expires: "never",
  },
};

const SOCIAL_LINKS = [
  "https://www.facebook.com/worldofraghava/",
  "https://www.instagram.com/worldofraghava/",
  "https://www.linkedin.com/company/worldofraghava/",
  "https://x.com/worldofraghava/",
];

const localSchema = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  name: "Raghava",
  image: "https://raghava.world/logo-white.svg",
  "@id": "https://raghava.world/",
  url: "https://raghava.world/",
  telephone: "9289212121",
  address: {
    "@type": "PostalAddress",
    streetAddress:
      "My Scape Road Opposite Medicover Hospital, Financial District",
    addressLocality: "Hyderabad",
    postalCode: "500032",
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 17.4128318,
    longitude: 78.33576029999999,
  },
  sameAs: SOCIAL_LINKS,
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Raghava",
  alternateName: "Raghava",
  url: "https://raghava.world/",
  logo: "https://raghava.world/logo-white.svg",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "9289212121",
    contactType: "sales",
    contactOption: "TollFree",
    areaServed: "IN",
    availableLanguage: ["en", "Hindi"],
  },
  sameAs: SOCIAL_LINKS,
};

export default function WebsiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className={`${fontVariables} font-sans min-h-screen relative`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      {/* <WebsiteLoader /> */}
      <Suspense fallback={<div className="h-150px bg-gray-[#F5F0E7]" />}>
        <Header />
      </Suspense>
      <Suspense
        fallback={<div className="min-h-screen bg-gray-[#F5F0E7] my-10" />}
      >
        <SmoothScroll>
          <Popup />
          <div className="relative z-10 bg-[#F5F0E7]">{children}</div>
        </SmoothScroll>
      </Suspense>
    </main>
  );
}
