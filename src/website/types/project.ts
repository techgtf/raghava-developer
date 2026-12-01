import { SeoTags } from "./CommonTypes";

export interface Typology {
  id: string;
  name: string;
  slug: string;
}

export interface SubTypology {
  id: string;
  name: string;
  slug: string;
}

export interface ProjectSubTypologyItem {
  id: string;
  projectId: string;
  subTypologyId: string;
  subTypology: SubTypology;
}

export interface City {
  id: string;
  name: string;
  slug: string;
}

export interface ProjectStatus {
  id: string;
  name: string;
  slug: string;
}

export interface ProjectPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ProjectFiles {
  desktopImage: string; // This is for the project page
  mobileImage?: string; // This is for the project page mobile
  featured?: string; // This is for the home page
  featuredMobile?: string; // This is for the home page mobile
  platterImage?: string; // This is for projects and platters page
  brochure?: string;
}

export type OtherDetails = {
  rera_no?: string;
  projectTag?: string;
  description?: string;
  rera_website?: string;
  link?: string;
  bhk?: string;
};

export type Platter = {
  id?: string;
  name?: string;
  slug?: string;
  description?: string | null;
  files?: {
    desktop_file?: string;
    mobile_file?: string;
  };
  type?: string;
  alt?: string;
  watermark?: string | null;
  status?: boolean;
  seoTags?: SeoTags;
  seq?: number;
};

export interface Project {
  id: string;
  slug: string;
  projectName: string;
  cityId: string;
  platterId: string;
  typologyId: string;
  projectStatusId: string;
  location: string;
  files: ProjectFiles;
  alt: string;
  watermark: string;
  brochure: string | null;
  seoTags: SeoTags;
  otherDetails?: OtherDetails;
  isPage: boolean;
  isFeature: boolean;
  status: boolean;
  seq: number;
  platter: Platter;
  city: City;
  typology: Typology;
  projectStatus: ProjectStatus;
  projectSubTypology: ProjectSubTypologyItem[];
  projectSection?: any;
  projectSectionByType?: any | "overview";
  youtubeChannel?: string;
}
