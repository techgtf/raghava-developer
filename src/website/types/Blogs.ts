import { SeoTags } from "./CommonTypes";

export interface BlogItem {
  id?: string;
  heading?: {
    tagLine?: string;
    main?: string;
    sub?: string;
  };
  title: string;
  dateAt: string;
  shortDescription?: string;
  slug: string;
  files?: {
    bgImage?: string;
    blogImage?: string;
    mobileImage?: string;
    desktopImage?: string;
    desktop?: string;
    mobile?: string;
    featured?: string;
  };
  description?: {
    short?: string;
    subHeading?: string;
    mainDetails?: string;
    tagline?: string;
    heading?: string;
    description?: string;
  };
  seoTags?: SeoTags;
  alt?: string;
  status?: boolean;
}

export type BlogList = BlogItem[];

export interface BlogPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface BlogsApiResponse {
  status: string;
  message: string;
  data: BlogItem[];
  pagination?: BlogPagination;
}

export interface SingleBlogResponse {
  status: string;
  message: string;
  data: BlogItem;
}

export const BlogListData: BlogList = [
  {
    heading: {
      tagLine: "Blog Details",
      main: "Insights That",
      sub: "Shape Better Decisions",
    },
    title: "What should buyers look for in a luxury apartment's floor plan?",
    dateAt: "14th Oct, 2026",
    shortDescription:
      "A luxury apartment's floor plan sets the stage for a life well lived. Discover what to consider before choosing your next high-end home, from flow to natural light and privacy.",
    slug: "blog-detail",
    files: {
      desktop: "/insights/bloglist/1.webp",
      mobile: "/insights/bloglist/1.webp",
      featured: "/insights/bloglist/1.webp",
    },
    description: {
      tagline: "Blog Details",
      heading: "Insights That",
      subHeading: "Shape Better Decisions",
      description:
        "Explore expert perspectives, market trends, real estate insights, and useful updates designed to help you stay informed and make smarter property decisions.",
    },
  },
  {
    heading: {
      tagLine: "Blog Details",
      main: "Insights That",
      sub: "Shape Better Decisions",
    },
    title: "What happens after a developer hands over your apartment?",
    dateAt: "10th Oct, 2026",
    shortDescription:
      "Receiving the keys to a new apartment is an important milestone, but it does not mark the end of the homebuying process. Harsha Reddy Ponguleti, Founder & Director of Raghava, believes buyers in Hyderabad's housing market should pay as much attention to the possession and handover stage as they do to the original property purchase.",
    slug: "blog-detail",
    files: {
      desktop: "/insights/bloglist/2.webp",
      mobile: "/insights/bloglist/2.webp",
      featured: "/insights/bloglist/2.webp",
    },
    description: {
      tagline: "Blog Details",
      heading: "Insights That",
      subHeading: "Shape Better Decisions",
      description:
        "Explore expert perspectives, market trends, real estate insights, and useful updates designed to help you stay informed and make smarter property decisions.",
    },
  },
  {
    heading: {
      tagLine: "Blog Details",
      main: "Insights That",
      sub: "Shape Better Decisions",
    },
    title:
      "Is buying a home near your workplace still a smart decision in Hyderabad?",
    dateAt: "12TH DEC, 2026",
    shortDescription:
      "Proximity to the workplace has traditionally been an important factor in residential property decisions. But Harsha Reddy Ponguleti, Founder & Director of Raghava, believes buyers in Hyderabad's real estate market should evaluate connectivity more broadly before choosing a home.",
    slug: "blog-detail",
    files: {
      desktop: "/insights/bloglist/1.webp",
      mobile: "/insights/bloglist/1.webp",
      featured: "/insights/bloglist/1.webp",
    },
    description: {
      tagline: "Blog Details",
      heading: "Insights That",
      subHeading: "Shape Better Decisions",
      description:
        "Explore expert perspectives, market trends, real estate insights, and useful updates designed to help you stay informed and make smarter property decisions.",
    },
  },
];

// Recent blogs are the same as blog list for now
export const Recentblogs: BlogList = [
  BlogListData[0],
  BlogListData[1],
  BlogListData[2],
];
