import { SeoTags } from "./CommonTypes";

export interface AboutOverviewSection {
  id?: string;
  pageSlug?: string;
  type?: string;
  title?: {
    tagLine?: string;
    establish?: string;
    main?: string;
    sub?: string;
    cursive?: string;
  };
  description?: {
    main?: string;
  } | null;
  files?: Record<string, string>;
  alt?: string | null;
  status?: boolean;
}

export interface AboutInstincSection {
  id?: string;
  pageSlug?: string;
  type?: string;
  title?: {
    main?: string;
    sub?: string;
    cursive?: string;
  };
  description?: {
    main?: string;
  } | null;
  files?: {
    desktopImage?: string;
    mobileImage?: string;
  };
  alt?: string | null;
  status?: boolean;
}

export interface VisionMissionSection {
  id?: string;
  pageSlug?: string;
  type?: string;
  title?: string;
  description?: string | null;
  files?: {
    charImage?: string;
  };
  alt?: string | null;
  list?: Array<{
    title: string;
    description: string;
  }> | null;
  status?: boolean;
}

export interface AboutManifestoSection {
  id?: string;
  pageSlug?: string;
  type?: string;
  title?: {
    main?: string;
    sub?: string;
    cursive?: string;
  };
  description?: {
    desc?: string;
    main?: string;
  } | null;
  files?: {
    charImage?: string;
  };
  alt?: string | null;
  status?: boolean;
}

export interface AboutProjectsSection {
  id?: string;
  pageSlug?: string;
  type?: string;
  title?: {
    main?: string;
    sub?: string;
    cursive?: string;
  };
  description?: string | null;
  files?: Record<string, string>;
  alt?: string | null;
  status?: boolean;
}

export interface AboutTimelineSection {
  id?: string;
  pageSlug?: string;
  type?: string;
  title?: {
    main?: string;
    sub?: string;
    cursive?: string;
  };
  description?: string | null;
  files?: {
    charImage?: string;
  };
  alt?: string | null;
  status?: boolean;
}

export interface AboutPageSections {
  about_overview?: AboutOverviewSection;
  about_instinc?: AboutInstincSection;
  vision_mission?: VisionMissionSection;
  about_manifesto?: AboutManifestoSection;
  about_projects?: AboutProjectsSection;
  about_timeline?: AboutTimelineSection;
  [key: string]: unknown;
}

export interface AboutPageData {
  id: string;
  pageName: string;
  slug: string;
  title: {
    tagLine?: string;
    tagline?: string;
    main?: string;
    sub?: string;
    cursive?: string;
  };
  description: {
    main?: string;
  };
  files: {
    deskopImage?: string;
    mobileImage?: string;
    [key: string]: string | undefined;
  };
  seoTags: SeoTags;
  alt?: string;
  watermark?: string | null;
  status?: boolean;
  sections?: AboutPageSections;
}

export interface AboutPageResponse {
  status: string;
  message: string;
  data: AboutPageData;
}

export interface PageContentDetailItem {
  id: string;
  title?: {
    main?: string;
    tagLine?: string;
    desc?: string;
    [key: string]: any;
  } | null;
  type: string;
  description?: string | null;
  files?: {
    desktop?: string;
    mobile?: string;
    image?: string;
    [key: string]: string | undefined;
  };
  alt?: string | null;
  watermark?: string | null;
  seq?: number;
  status?: boolean;
}

export interface PageContentDetailsResponse {
  status: string;
  message: string;
  data: PageContentDetailItem[];
}

export interface TimelineItemApi {
  id: string;
  title: string;
  year: string;
  files?: {
    desktopImage?: string;
    mobileImage?: string;
    [key: string]: string | undefined;
  };
  alt?: string | null;
  watermark?: string | null;
  description: string;
  seq?: number;
}

export interface TimelineResponse {
  status: string;
  message: string;
  data: TimelineItemApi[];
}
