import { SeoTags } from "./CommonTypes";

export interface BlogOverviewSection {
  id?: string;
  pageSlug?: string;
  type?: string;
  title?: {
    main?: string;
    sub?: string;
    cursive?: string;
    tagLine?: string;
  };
  description?: {
    main?: string;
  } | null;
  files?: {
    desktop?: string;
    mobile?: string;
  };
  alt?: string;
  status?: boolean;
}

export interface BlogPageSections {
  blog_overview?: BlogOverviewSection;
  [key: string]: any;
}

export interface PagesResponse<T = Record<string, unknown>> {
  status: string;
  message: string;
  data: {
    id: string;
    pageName: string;
    slug: string;
    title: {
      tagline?: string;
      tagLine?: string;
      title?: string;
      main?: string;
      sub?: string;
      cursive?: string;
    };
    description: { main: string };
    type: "image" | "video";
    watermark?: string;
    files: {
      desktop_file?: string;
      mobile_file?: string;
      deskopImage?: string;
      mobileImage?: string;
    };
    alt?: string;
    seoTags: SeoTags;
    sections?: T;
  };
}

export type PagePagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};
