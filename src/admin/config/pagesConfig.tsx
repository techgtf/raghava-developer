import { IconType } from "react-icons";
import { HiOutlineFolder, HiOutlineDocumentText } from "react-icons/hi";
import { AdminSectionConfig, FormField, FilterConfig } from "./adminConfig";
import {
  HOME_SECTIONS,
  CONTACT_US_SECTIONS,
  BLOG_PAGE_SECTIONS,
  // Sections Defi
  SectionDefinition,
  FAQS_SECTIONS,
  PROJECTS_SECTIONS,
  DISCLAIMER_SECTIONS,
  PRIVACY_POLICY_SECTIONS,
  TERMS_AND_CONDITIONS_SECTIONS,
  ABOUT_SECTIONS,
  CAREER_SECTIONS,
  MEDIA_CENTER,
  CHANNEL_PARTNERS,
  NRI_CORNER_SECTIONS,
  EMI_CALCULATOR_SECTIONS,
  HOME_LOAN_SECTIONS,
} from "./pageSectionFields";

export type PageConfig = {
  title: string;
  icon: IconType;
  slug: string;
  endpoint: string;
};

// This is for page data
export const PAGE_BASIC_DETAILS: AdminSectionConfig = {
  title: "Pages",
  noun: "Pages",
  endpoint: "/admin/pages",
  icon: HiOutlineDocumentText,
  listColumns: [
    { key: "pageName", title: "Name", dataKey: "pageName" },
    // { key: "slug", title: "Slug", dataKey: "slug" },
    { key: "sequence", title: "Sequence", dataKey: "seq" },
    { key: "status", title: "Status", dataKey: "status" },
    {
      key: "add_page_sections",
      title: "Add Page Sections",
      dataKey: "add_page_sections",
      isAction: true,
      showIcon: true,
      linkTemplate: "/admin/{slug}/{id}/sections",
    },
  ],
  displaySearch: true,
  fields: [
    {
      name: "pageName",
      label: "Page Name",
      type: "select",
      options: [
        { label: "Home", value: "home" },
        { label: "About Us", value: "about" },
        { label: "Projects", value: "projects" },
        { label: "Career", value: "career" },
        { label: "Media Center", value: "media-center" },
        { label: "Channel Partners", value: "channel-partners" },
        { label: "FAQ", value: "faq" },
        // { label: "Testimonials", value: "testimonials" },
        { label: "Blogs", value: "blogs" },
        { label: "Contact Us", value: "contact-us" },
        { label: "Nri Corner", value: "nri-corner" },
        { label: "Emi Calculator", value: "emi-calculator" },
        { label: "Home Loan", value: "home-loan" },
        { label: "Tax Benefits", value: "tax-benefits" },
        { label: "Manifesto", value: "manifesto" },

        // Legal
        { label: "Disclaimer", value: "disclaimer" },
        { label: "Privacy Policy", value: "privacy-policy" },
        { label: "Terms & Conditions", value: "terms-and-conditions" },
      ],
      dynamicSource: "pages",
      excludeExisting: true,
      section: "Basic Information",
      required: true,
      colSpan: "w-full",
      disabledInEdit: true,
    },
    {
      name: "title.tagLine",
      label: "Page TagLine",
      type: "text",
      section: "Basic Information",
    },
    {
      name: "title.main",
      label: "Main Heading",
      type: "text",
      section: "Basic Information",
    },
    {
      name: "title.sub",
      label: "Sub Heading",
      type: "text",
      section: "Basic Information",
    },
    {
      name: "title.sub1",
      label: "Optional Heading",
      type: "text",
      placeholder: "Enter text",
      section: "Basic Information",
    },
    {
      name: "description.main",
      label: "Description",
      type: "textarea",
      section: "Basic Information",
    },

    {
      name: "seoTags.meta_title",
      label: "Meta Title",
      type: "text",
      section: "SEO Settings",
    },
    {
      name: "seoTags.meta_keywords",
      label: "Meta Keywords",
      type: "textarea",
      section: "SEO Settings",
    },
    {
      name: "seoTags.meta_description",
      label: "Meta Description",
      type: "textarea",
      section: "SEO Settings",
    },
    {
      type: "textarea",
      name: "seoTags.headData",
      label: "Head Data",
      section: "SEO Scripts",
    },
    {
      type: "textarea",
      name: "seoTags.bodyData",
      label: "Body Data",
      section: "SEO Scripts",
    },
    {
      type: "select",
      label: "Page Type",
      name: "type",
      section: "Images",
      options: [
        { value: "image", label: "Image" },
        { value: "video", label: "Video" },
      ],
      defaultValue: "image",
    },
    {
      name: "watermark",
      type: "text",
      label: "",
      placeholder: "Watermark",
      section: "Images",
      // showIf: (formValues: any) => formValues.type === "image",
    },
    {
      name: "alt",
      label: "",
      placeholder: "Alt Text",
      type: "text",
      section: "Images",
    },
    {
      name: "deskopImage",
      label: "Desktop Image",
      type: "image",
      section: "Images",
      showIf: (formValues: any) => formValues.type === "image",
      hint: "Recommended: 1440x778 (16:9). Format: WebP. Max: 800KB",
    },
    {
      name: "mobileImage",
      label: "Mobile Image",
      type: "image",
      section: "Images",
      showIf: (formValues: any) => formValues.type === "image",
      hint: "Recommended: 9:16 Aspect Ratio. Format: WebP. Max: 500KB",
    },
    {
      name: "link",
      label: "",
      type: "text",
      placeholder: "Youtube video link",
      section: "Images",
      showIf: (formValues: any) => formValues.type === "video",
    },
    {
      name: "poster",
      label: "Thumbnail",
      type: "image",
      section: "Images",
      showIf: (formValues: any) => formValues.type === "video",
    },
    {
      name: "desktopVideo",
      label: "Desktop Video",
      type: "video",
      section: "Images",
      showIf: (formValues: any) => formValues.type === "video",
    },
    {
      name: "mobileVideo",
      label: "Mobile Video",
      type: "video",
      section: "Images",
      showIf: (formValues: any) => formValues.type === "video",
    },
  ],
};

const ALL_PAGE_SECTIONS: Record<string, Record<string, SectionDefinition>> = {
  home: HOME_SECTIONS,
  "contact-us": CONTACT_US_SECTIONS,
  blogs: BLOG_PAGE_SECTIONS,
  about: ABOUT_SECTIONS,
  faq: FAQS_SECTIONS,
  projects: PROJECTS_SECTIONS,
  career: CAREER_SECTIONS,
  "media-center": MEDIA_CENTER,
  "channel-partners": CHANNEL_PARTNERS,
  "nri-corner": NRI_CORNER_SECTIONS,
  "emi-calculator": EMI_CALCULATOR_SECTIONS,
  "home-loan": HOME_LOAN_SECTIONS,
  disclaimer: DISCLAIMER_SECTIONS,
  "privacy-policy": PRIVACY_POLICY_SECTIONS,
  "terms-and-conditions": TERMS_AND_CONDITIONS_SECTIONS,
};

// Generates the registry for dropdowns
export const PAGE_SECTION_REGISTRY = Object.entries(ALL_PAGE_SECTIONS).reduce(
  (acc, [pageSlug, sections]) => {
    acc[pageSlug] = Object.entries(sections).map(([type, def]) => ({
      id: type,
      name: def.name,
      type: type,
      excludeDefaultFields: def.excludeDefaultFields,
    }));
    return acc;
  },
  {} as Record<string, any[]>,
);

// Generates the fields for forms
export const PAGE_SECTION_FIELDS = Object.values(ALL_PAGE_SECTIONS).reduce(
  (acc, sections) => {
    Object.entries(sections).forEach(([type, def]) => {
      acc[type] = def.fields;
    });
    return acc;
  },
  {} as Record<string, FormField[]>,
);

// Generates the endpoints mapping
export const PAGE_SECTION_ENDPOINTS = Object.values(ALL_PAGE_SECTIONS).reduce(
  (acc, sections) => {
    Object.entries(sections).forEach(([type, def]) => {
      if (def.endpoint) {
        acc[type] = def.endpoint;
      }
    });
    return acc;
  },
  {} as Record<string, string>,
);

export const PAGE_SECTION_TABLE_DATA_API = Object.values(
  ALL_PAGE_SECTIONS,
).reduce(
  (acc, sections) => {
    Object.entries(sections).forEach(([type, def]) => {
      if (def.tableDataApi) {
        acc[type] = def.tableDataApi;
      }
    });
    return acc;
  },
  {} as Record<string, string>,
);

// Generates the query params mapping
export const PAGE_SECTION_PARAMS = Object.values(ALL_PAGE_SECTIONS).reduce(
  (acc, sections) => {
    Object.entries(sections).forEach(([type, def]) => {
      if (def.queryParams) {
        acc[type] = def.queryParams;
      }
    });
    return acc;
  },
  {} as Record<string, Record<string, any>>,
);

// Generates the layout mapping
export const PAGE_SECTION_LAYOUTS = Object.values(ALL_PAGE_SECTIONS).reduce(
  (acc, sections) => {
    Object.entries(sections).forEach(([type, def]) => {
      if (def.layout) {
        acc[type] = def.layout;
      }
    });
    return acc;
  },
  {} as Record<string, "split" | "full">,
);

// This is for page section list
export const DEFAULT_PAGE_SECTION_FIELDS: AdminSectionConfig = {
  title: "Page Section",
  noun: "sections",
  icon: HiOutlineFolder,
  endpoint: "/admin/page-sections",
  hideInSidebar: true,
  // tableDataApi: "/admin/page-sections",
  listColumns: [
    { key: "name", title: "Section Name", dataKey: "type" },
    { key: "status", title: "status", dataKey: "status" },
    { key: "seq", title: "Sequence", dataKey: "seq" },
    { key: "more_details", title: "More Details", dataKey: "more_details" },
  ],
  fields: [],
};

// This is for sections list page
export const PAGE_SECTION_LIST_FIELDS = Object.values(ALL_PAGE_SECTIONS).reduce(
  (acc, sections) => {
    Object.entries(sections).forEach(([type, def]) => {
      if ((def as any).listFields) {
        acc[type] = (def as any).listFields;
      }
    });

    return acc;
  },
  {} as Record<string, FormField[]>,
);

// This is for custom list columns per section
export const PAGE_SECTION_COLUMNS = Object.values(ALL_PAGE_SECTIONS).reduce(
  (acc, sections) => {
    Object.entries(sections).forEach(([type, def]) => {
      if ((def as any).listColumns) {
        acc[type] = (def as any).listColumns;
      }
    });

    return acc;
  },
  {} as Record<string, any[]>,
);

// This is for page section list custom actions
export const PAGE_SECTION_CUSTOM_ACTIONS = Object.values(
  ALL_PAGE_SECTIONS,
).reduce(
  (acc, sections) => {
    Object.entries(sections).forEach(([type, def]) => {
      if ((def as any).customActions) {
        acc[type] = (def as any).customActions;
      }
    });

    return acc;
  },
  {} as Record<string, any[]>,
);

// This is for page section table filters
export const PAGE_SECTION_FILTERS = Object.values(ALL_PAGE_SECTIONS).reduce(
  (acc, sections) => {
    Object.entries(sections).forEach(([type, def]) => {
      if ((def as any).filters) {
        acc[type] = (def as any).filters;
      }
    });

    return acc;
  },
  {} as Record<string, FilterConfig[]>,
);

export const PAGE_SECTION_DISPLAY_SEARCH = Object.values(
  ALL_PAGE_SECTIONS,
).reduce(
  (acc, sections) => {
    Object.entries(sections).forEach(([type, def]) => {
      if ((def as any).displaySearch) {
        acc[type] = (def as any).displaySearch;
      }
    });
    return acc;
  },
  {} as Record<string, NonNullable<SectionDefinition["displaySearch"]>>,
);
