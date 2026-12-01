// src/admin/config/projectsConfig.ts
// ─────────────────────────────────────────────────────────────────────────────
import { IconType } from "react-icons";
import {
  HiOutlineFolder,
  HiOutlineChartPie,
  HiOutlineCollection,
  HiOutlineClipboardList,
} from "react-icons/hi";
import type {
  ListColumn,
  FieldType,
  FieldOption,
  FormField,
} from "./adminConfig";

export type { FieldType, FieldOption, FormField };

export interface FilterConfig {
  name: string;
  label: string;
  options?: { label: string; value: string }[];
  dynamicSource?: string;
  customEndpoint?: string;
  labelField?: string;
  valueField?: string;
}

export interface ProjectSectionConfig {
  title: string;
  noun: string;
  fields: FormField[];
  listColumns: ListColumn[];
  endpoint: string;
  tableDataApi?: string;
  queryParams?: Record<string, any>;
  icon?: IconType;
  filters?: FilterConfig[];
  displaySearch?: boolean;
  hideInSidebar?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION CONFIGS
// ─────────────────────────────────────────────────────────────────────────────

export const PROJECT: ProjectSectionConfig = {
  title: "Project",
  noun: "projects",
  endpoint: "/admin/project",
  icon: HiOutlineClipboardList,
  fields: [
    {
      name: "projectName",
      label: "Name",
      type: "text",
      placeholder: "Project Name",
      section: "General Information",
      colSpan: "w-[48%]",
      required: true,
    },
    {
      name: "location",
      label: "Project Location",
      type: "text",
      placeholder: "Sonipat, Haryana",
      section: "General Information",
      colSpan: "w-[48%]",
    },
    {
      name: "platterId",
      label: "Platter",
      type: "select",
      section: "General Information",
      dynamicSource: "platter",
      required: true,
      colSpan: "w-[48%]",
    },
    {
      name: "projectStatusId",
      label: "Project Status",
      type: "select",
      section: "General Information",
      dynamicSource: "project-status",
      required: true,
      colSpan: "w-[48%]",
    },
    {
      name: "cityId",
      label: "Choose Project City",
      type: "select",
      section: "General Information",
      customEndpoint: "/admin/cities",
      required: true,
      colSpan: "w-[48%]",
    },

    {
      name: "otherDetails.tagline",
      label: "Tagline",
      type: "text",
      placeholder: "Living",
      section: "General Information",
      colSpan: "w-[48%]",
    },
    {
      name: "otherDetails.sub_tagline",
      label: "Sub Tagline",
      type: "text",
      placeholder: "A Raghava Project",
      section: "General Information",
      colSpan: "w-[48%]",
    },
    {
      name: "otherDetails.description",
      label: "Project short description",
      type: "textarea",
      section: "General Information",
    },

    {
      name: "typologyId",
      label: "Select Typologies",
      type: "select",
      section: "Typologies",
      dynamicSource: "typology",
      colSpan: "w-full",
    },
    {
      name: "subTypologyId",
      label: "Select Sub Typologies",
      type: "multiselect",
      section: "Typologies",
      dynamicSource: "subtypology?limit=50",
      dependsOn: "typologyId",
    },

    {
      name: "seoTags.title",
      label: "Meta Title",
      type: "text",
      section: "SEO Settings",
    },
    {
      name: "seoTags.keywords",
      label: "Meta Keywords",
      type: "textarea",
      section: "SEO Settings",
    },
    {
      name: "seoTags.description",
      label: "Meta Description",
      type: "textarea",
      section: "SEO Settings",
    },
    {
      type: "textarea",
      name: "seoTags.headData",
      label: "Head Data",
      section: "SEO Settings",
    },
    {
      type: "textarea",
      name: "seoTags.bodyData",
      label: "Body Data",
      section: "SEO Settings",
    },
    {
      name: "alt",
      label: "",
      type: "text",
      placeholder: "Alt Text",
      section: "Images",
    },

    // ---------------- FILES ----------------
    {
      name: "logo",
      label: "Project Logo",
      type: "image",
      section: "Images",
    },
    {
      name: "featuredImage",
      label: "Featured Image",
      type: "image",
      section: "Images",
      required: true,
      hint: "Recommended: 720x520. Format: WebP. For Platter Page",
    },
    {
      name: "desktopImage",
      label: "Desktop Image",
      type: "image",
      section: "Images",
      hint: "Recommended: 1577x997. Format: WebP. Max: 800KB",
    },
    {
      name: "mobileImage",
      label: "Mobiel Image",
      type: "image",
      section: "Images",
      hint: "Recommended: 9:16 Aspect Ratio. Format: WebP. Max: 500KB",
    },

    {
      name: "desktopVideo",
      label: "Project Video",
      type: "video",
      section: "Images",
      hint: "Recommended Size: MAX 50MB",
    },

    {
      name: "brochure",
      label: "Upload Brochure",
      type: "file",
      section: "Images",
    },
  ],
  listColumns: [
    { key: "name", title: "Name", dataKey: "projectName" },

    { key: "seq", title: "Sequence", dataKey: "seq" },
    { key: "status", title: "Active", dataKey: "status" },
    {
      key: "isFeature",
      title: "Featured",
      dataKey: "isFeature",
      payloadKey: "feature",
    },
    { key: "isPage", title: "isPage", dataKey: "isPage" },
    {
      key: "add_project_section",
      title: "Add Project Section",
      dataKey: "add_project_section",
      isAction: true,
      showIcon: true,
      linkTemplate: "/admin/{slug}/{id}/sections",
    },
  ],
  displaySearch: true,
};

// Default fields for the sections
export const DEFAULT_PROJECT_SECTION_FIELDS: ProjectSectionConfig = {
  title: "Project Section",
  noun: "sections",
  icon: HiOutlineChartPie,
  endpoint: "/admin/project-sections",
  tableDataApi: "/admin/project-sections/{projectId}/sections",
  hideInSidebar: true,
  listColumns: [
    { key: "type", title: "Section Type", dataKey: "type" },
    { key: "name", title: "Section Title", dataKey: "title.sectionTitle" },
    { key: "sequence", title: "Sequence", dataKey: "seq" },
    { key: "status", title: "Active", dataKey: "status" },
    { key: "more_details", title: "More Details", dataKey: "more_details" },
  ],

  fields: [
    {
      name: "title.sectionTitle",
      label: "Section Title",
      type: "text",
      placeholder: "Overview, Specification, Location Advantages",
      section: "Basic Information",
      required: true,
    },
    {
      name: "title.main",
      label: "Main Heading",
      type: "text",
      placeholder: "",
      section: "Basic Information",
      colSpan: "w-[31%]",
    },
    {
      name: "title.subTitle",
      label: "Sub Heading",
      type: "text",
      placeholder: "",
      section: "Basic Information",
      colSpan: "w-[31%]",
    },
    {
      name: "title.cursive",
      label: "Cursive Heading",
      type: "text",
      placeholder: "",
      section: "Basic Information",
      colSpan: "w-[31%]",
    },
    // Files Part
  ],
};

// Section Fields
export const PROJECT_SECTION_FIELDS: Record<string, FormField[]> = {
  overview: [
    {
      name: "description.short",
      label: "Description",
      type: "textarea",
      placeholder: "",
      section: "Basic Information",
      // colSpan: "w-[48%]",
    },
    {
      name: "alt",
      label: "",
      placeholder: "Alt Text",
      type: "text",
      section: "Basic Information",
      colSpan: "w-[48%]",
    },
    {
      name: "watermark",
      label: "",
      placeholder: "Watermark",
      type: "text",
      section: "Basic Information",
      colSpan: "w-[48%]",
    },
    {
      name: "list",
      label: "Overview Number",
      type: "repeater",
      addButtonText: "Add",
      section: "Overview Number",
      colSpan: "w-full",
      minItems: 1,
      maxItems: 6,
      repeaterFields: [
        {
          name: "key",
          label: "",
          type: "text",
          placeholder: "7,8, 50",
          required: true,
          colSpan: "w-[48%]",
        },
        {
          name: "value",
          label: "",
          type: "text",
          placeholder: "Acres, Floors",
          required: true,
          colSpan: "w-[48%]",
        },
      ],
    },
    {
      name: "desktopImage",
      label: "Section Desktop Image",
      type: "image",
      section: "Media",
    },
    {
      name: "mobileImage",
      label: "Section Mobile Image",
      type: "image",
      section: "Media",
    },
  ],
  highlight: [],
  amenities: [
    {
      name: "description.short",
      label: "Description",
      type: "textarea",
      placeholder: "",
      section: "Basic Information",
    },
    {
      name: "image1",
      label: "Image 1",
      type: "image",
      section: "Aminity  Images",
    },
    {
      name: "image2",
      label: "Image 2",
      type: "image",
      section: "Aminity  Images",
    },
    {
      name: "image3",
      label: "Image 3",
      type: "image",
      section: "Aminity  Images",
    },
  ],
  specification: [],
  floorPlan: [
    {
      name: "title.master_title",
      label: "Master Plan Heading",
      type: "text",
      section: "Basic Information",
      placeholder: "Master Plan",
      defaultValue: "Master Plan",
    },
    {
      name: "desktopImage",
      label: "Master Plan Image Large",
      type: "image",
      section: "Media",
    },
    {
      name: "mobileImage",
      label: "Master Plan Image Small",
      type: "image",
      section: "Media",
    },
  ],
  locationadvantage: [
    {
      name: "link",
      label: "Iframe Embed Code / Link",
      type: "textarea",
      section: "Iframe",
    },
    {
      name: "alt",
      label: "",
      placeholder: "Alt Text",
      type: "text",
      section: "Media",
    },
    {
      name: "image",
      label: "Desktop Image",
      type: "image",
      section: "Media",
      hint: "Recommended aspect ratio: 16:9",
    },
    {
      name: "mobileImage",
      label: "Mobile Image",
      type: "image",
      section: "Media",
      hint: "Recommended aspect ratio: 9:16",
    },
  ],
  gallery: [
    {
      name: "alt",
      label: "",
      placeholder: "Alt Text",
      type: "text",
      section: "Media",
    },
    {
      name: "watermark",
      label: "",
      placeholder: "Watermark",
      type: "text",
      section: "Media",
    },
    {
      name: "charImage",
      label: "Desktop Image",
      type: "image",
      section: "Media",
    },
  ],
  construction: [
    {
      name: "description.short",
      label: "Description",
      type: "textarea",
      placeholder: "",
      section: "Basic Information",
      // colSpan: "w-[48%]",
    },
    {
      name: "alt",
      label: "",
      placeholder: "Alt Text",
      type: "text",
      section: "Media",
    },
    {
      name: "watermark",
      label: "",
      placeholder: "Watermark",
      type: "text",
      section: "Media",
    },
    {
      name: "charImage",
      label: "Desktop Image",
      type: "image",
      section: "Media",
    },
  ],
  faq: [
    {
      name: "description.short",
      label: "Description",
      type: "textarea",
      placeholder: "",
      section: "Basic Information",
    },
    {
      name: "alt",
      label: "",
      placeholder: "Alt Text",
      type: "text",
      section: "Media",
    },
    {
      name: "watermark",
      label: "",
      placeholder: "Watermark",
      type: "text",
      section: "Media",
    },
    {
      name: "charImage",
      label: "Char Image",
      type: "image",
      section: "Media",
    },
  ],
};

// This is for the project sections lists => /project-highlits, etc.
export const PROJECT_SECTION_LIST_FIELDS: Record<string, FormField[]> = {
  highlights: [
    {
      name: "title.cursive",
      label: "Cursive Heading",
      type: "text",
      placeholder: "Sky Island",
      required: true,
      section: "Highlight Details",
      colSpan: "w-[48%]",
    },
    {
      name: "title.heading",
      label: "Heading Title",
      type: "text",
      placeholder: "A WORLD ABOVE THE CITY",
      required: true,
      colSpan: "w-[48%]",
      section: "Highlight Details",
    },

    {
      name: "shortDescription",
      label: "description",
      type: "textarea",
      section: "Highlight Details",
    },
    {
      name: "alt",
      label: "",
      placeholder: "Alt Text",
      type: "text",
      section: "Media",
    },
    {
      name: "image",
      label: "Desktop Image",
      type: "image",
      section: "Media",
      hint: "Recommended aspect ratio: 16:9",
    },
    {
      name: "mobileImage",
      label: "Mobile Image",
      type: "image",
      section: "Media",
      hint: "Recommended aspect ratio: 9:16",
    },
  ],
  amenities: [
    {
      name: "title",
      label: "Amenity Title",
      type: "text",
      placeholder: "e.g. State-of-the-Art Multiplex",
      required: true,
      section: "Amenity Icons and Title",
    },
    {
      name: "watermark",
      label: "Watermark",
      type: "text",
      placeholder: "Artistic Impression",
      section: "Amenity Icons and Title",
      colSpan: "w-full",
    },

    {
      name: "alt",
      label: "",
      type: "text",
      placeholder: "write alt text",
      section: "Media",
      colSpan: "w-full",
    },
    {
      name: "image",
      label: "Image",
      type: "image",
      required: true,
      section: "Media",
    },
  ],
  specifications: [
    {
      name: "title",
      label: "Heading",
      type: "text",
      placeholder: "Structure & Engineering",
      required: true,
      section: "Specifications Details",
    },
    {
      name: "tag",
      label: "TagLine",
      type: "text",
      placeholder: "THE BUILDING",
      required: true,
      section: "Specifications Details",
      colSpan: "w-[48%]",
    },

    {
      name: "alt",
      label: "Alt Text",
      placeholder: "Bulding, Stracture",
      type: "text",
      section: "Specifications Details",
      colSpan: "w-[48%]",
    },
    {
      name: "image",
      label: "Image",
      type: "image",
      section: "Media",
      hint: "Recommended aspect ratio: 9:16",
    },
  ],
  floorPlan: [
    // {
    //   name: "type",
    //   label: "Plan Type",
    //   type: "select",
    //   options: [
    //     { label: "Master Plan", value: "masterplan" },
    //     { label: "Floor Plan", value: "floorplan" },
    //     // { label: "Unit Plan", value: "unitplan" },
    //   ],
    //   section: "Plan Details",
    //   required: true,
    //   colSpan: "w-[100%]",
    //   defaultValue: "floorplan",
    // },
    {
      name: "type",
      label: "",
      type: "hidden",
      section: "Plan Details",
      colSpan: "w-[100%]",
      defaultValue: "floorplan",
    },
    {
      name: "heading.title",
      label: "Plan Title",
      type: "text",
      placeholder: "Tower-1, Tower-2, 3 BHK floor plan, etc.",
      section: "Plan Details",
      colSpan: "w-[100%]",
    },

    //  ==========================
    {
      name: "list",
      label: "Plan Details",
      type: "repeater",
      addButtonText: "Add Details",
      section: "Plan Details",
      colSpan: "w-full",
      minItems: 2,
      maxItems: 2,
      // isFlatArray: true,
      // defaultValue: [],
      repeaterFields: [
        {
          name: "key",
          label: "Key",
          type: "text",
          placeholder: "Unit, East-Facing, North-Facing, etc.",
          required: true,
          colSpan: "w-[48%]",
        },
        {
          name: "value",
          label: "Value",
          type: "text",
          placeholder: "8250 Sq.ft - 8900 Sq.ft",
          required: true,
          colSpan: "w-[48%]",
        },
      ],
    },
    {
      name: "alt",
      label: "Alt Text",
      type: "text",
      section: "Media",
    },
    {
      name: "xlImg",
      label: "Large Image",
      type: "image",
      section: "Media",
    },
    {
      name: "smImg",
      label: "Small Image",
      type: "image",
      section: "Media",
    },
  ],

  locationadvantage: [
    {
      name: "title",
      label: "Advantage Title",
      type: "text",
      placeholder: "e.g. Prem Temple, Yamuna Expressway",
      required: true,
      section: "Advantage Details",
    },
    {
      name: "duration",
      label: "Time Duration",
      type: "text",
      placeholder: "e.g. 5, 10, 20, etc.",
      required: true,
      section: "Advantage Details",
      colSpan: "w-[48%]",
    },
    {
      name: "durationUnit",
      label: "Duration Unit",
      type: "text",
      placeholder: "e.g. Min, Hour, etc.",
      required: true,
      colSpan: "w-[48%]",
      section: "Advantage Details",
    },
  ],

  gallery: [
    {
      name: "fileType",
      label: "Media Type",
      type: "select",
      options: [
        { label: "Image", value: "image" },
        { label: "Video", value: "video" },
      ],
      colSpan: "w-full",
      required: true,
      defaultValue: "image",
      section: "Media",
    },
    {
      name: "title",
      label: "Title  Alt",
      type: "text",
      placeholder: "Club House Exterior",
      section: "Gallery Details",
    },
    {
      name: "alt",
      label: "Image Alt",
      type: "text",
      placeholder: "e.g. Club House Exterior",
      section: "Gallery Details",
    },
    {
      name: "watermark",
      label: "Watermark",
      type: "text",
      placeholder: "Artistic Impression",
      section: "Gallery Details",
      colSpan: "w-full",
    },
    // Media Fields
    {
      name: "video",
      label: "Image",
      type: "video",
      required: true,
      section: "Media",
      showIf: (formValues: any) => formValues.fileType === "video",
    },
    {
      name: "image",
      label: "Image",
      type: "image",
      required: true,
      section: "Media",
      hint: "Recommended: 1440x778 582X382. Format: WebP. Max: 800KB",
      showIf: (formValues: any) => formValues.fileType === "image",
    },
    // {
    //   name: "mobileImage",
    //   label: "Mobile Image",
    //   type: "image",
    //   section: "Media",
    //   hint: "Recommended: 9:16 Aspect Ratio. Format: WebP. Max: 500KB",
    // },
  ],
  construction: [
    {
      name: "title",
      label: "title",
      type: "text",
      section: "Project Details",
    },
    {
      name: "towerId",
      label: "Tower",
      type: "select",
      customEndpoint: "/admin/project-tower",
      required: true,
      colSpan: "w-[48%]",
      section: "Project Details",
    },

    {
      name: "year",
      label: "Year",
      type: "date",
      required: true,
      colSpan: "w-[48%]",
      section: "Project Details",
    },
    {
      name: "alt",
      label: "Image Alt",
      type: "text",
      placeholder: "e.g. Construction progress",
      section: "Project Details",
    },
    {
      name: "fileType",
      label: "Media Type",
      type: "select",
      options: [
        { label: "Image", value: "image" },
        { label: "Video", value: "video" },
        { label: "Link", value: "link" },
      ],
      colSpan: "w-full",
      required: true,
      defaultValue: "image",
      section: "Media",
    },
    {
      name: "largeFile",
      label: "Desktop Image",
      type: "image",
      section: "Media",
      required: true,
      hint: "Upload large image. Format: WebP",
      showIf: (formValues: any) => formValues.fileType === "image",
    },
    {
      name: "smallFile",
      label: "Mobile Image",
      type: "image",
      section: "Media",
      hint: "Upload small image. Format: WebP",
      showIf: (formValues: any) => formValues.fileType === "image",
    },
    {
      name: "largeFile",
      label: "Video",
      type: "video",
      section: "Media",
      required: true,
      hint: "Upload small image. Format: WebP",
      showIf: (formValues: any) => formValues.fileType === "video",
    },
    {
      name: "link",
      label: "URL/Link of Youtube",
      type: "text",
      section: "Media",
      required: true,
      showIf: (formValues: any) => formValues.fileType === "link",
    },
  ],
  faq: [
    {
      name: "question",
      label: "Question",
      type: "text",
      placeholder: "Enter que...",
    },
    {
      name: "answer",
      label: "Answer",
      type: "textarea",
      placeholder: "Enter Ans...",
    },
  ],
};

export const PROJECT_SECTION_COLUMNS: Record<string, any[]> = {
  highlights: [
    { key: "image", title: "Image", dataKey: "image", type: "image" },
    { key: "title", title: "Title", dataKey: "title.cursive" },
    { key: "status", title: "Status", dataKey: "status" },
  ],

  amenities: [
    {
      key: "image",
      title: "Image",
      dataKey: "image",
      type: "image",
    },
    { key: "title", title: "Title", dataKey: "title" },
    { key: "status", title: "Status", dataKey: "status" },
  ],
  specifications: [
    { key: "title", title: "Title", dataKey: "title" },
    { key: "tag", title: "Tag", dataKey: "tag" },
    {
      key: "image",
      title: "Image",
      dataKey: "image",
      type: "image",
    },
    {
      key: "add_spec_tabs",
      title: "Add Tabs",
      dataKey: "add_spec_tabs",
      isAction: true,
      showIcon: false,
      linkTemplate:
        "/admin/specification_tabs?projectId={id}&specificationId={id}",
    },
    { key: "status", title: "Status", dataKey: "status" },
  ],

  floorPlan: [
    { key: "heading.title", title: "Plan Title", dataKey: "heading.title" },
    {
      key: "image",
      title: "Desktop Image",
      dataKey: "xlImg",
      type: "image",
    },
    { key: "status", title: "Status", dataKey: "status" },
  ],
  locationadvantage: [
    { key: "title", title: "Location", dataKey: "title" },
    { key: "duration", title: "Duration", dataKey: "duration" },
    { key: "duration", title: "Duration Unit", dataKey: "durationUnit" },
    { key: "status", title: "Status", dataKey: "status" },
  ],
  gallery: [
    // { key: "fileType", title: "Media Type", dataKey: "fileType", },
    { key: "title", title: "title", dataKey: "title" },
    {
      key: "image",
      title: "Media File",
      dataKey: "image",
      type: "image",
    },
    { key: "status", title: "Status", dataKey: "status" },
  ],
  construction: [
    {
      key: "largeFile",
      title: "Image/Video",
      dataKey: "largeFile",
      type: "",
    },
    {
      key: "fileType",
      title: "Image/Video",
      dataKey: "fileType",
      type: "badge",
    },
    { key: "title", title: "Title", dataKey: "title" },

    { key: "status", title: "Status", dataKey: "status" },
  ],
};

export const PROJECT_SECTION_ENDPOINTS: Record<string, string> = {
  banner: "/admin/project-banner",
  highlights: "/admin/project-highlights",
  amenities: "/admin/project-amenities",
  inventory: "/admin/project-inventory",
  specifications: "/admin/project-specification",
  floorPlan: "/admin/project-floorplan",
  locationadvantage: "/admin/project-location",
  gallery: "/admin/project-gallery",
  construction: "/admin/project-construction",
  faq: "/admin/project-faq",
};

export const PROJECT_SECTION_PARAMS: Record<string, Record<string, any>> = {
  // Add section-specific params here if needed
  //E.g  highlight: { active: true },
  highlights: { active: true },
  construction: [
    //   filters: [
    //   {
    //     name: "type",
    //     label: "Amenities",
    //     options: [
    //       { label: "Interior", value: "interior" },
    //       { label: "Exterior", value: "exterior" },
    //     ],
    //   },
    // ],
  ],
};

export const PROJECT_SECTION_FILTERS: Record<string, FilterConfig[]> = {
  // Add section-specific filters here if needed
};
