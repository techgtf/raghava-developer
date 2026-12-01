// src/admin/config/adminConfig.ts
// ─────────────────────────────────────────────────────────────────────────────
// Single source of truth for every dynamic admin section.
// Each key matches the Next.js [slug] segment exactly.
// ─────────────────────────────────────────────────────────────────────────────
import { IconType } from "react-icons";
import {
  HiOutlineFolder,
  HiOutlineChartPie,
  HiOutlineCollection,
  HiOutlineShare,
} from "react-icons/hi";

import { PROJECT, DEFAULT_PROJECT_SECTION_FIELDS } from "./projectsConfig";
import { PAGE_BASIC_DETAILS, DEFAULT_PAGE_SECTION_FIELDS } from "./pagesConfig";
import { MANAGE_BLOGS, MANAGE_TIMELINE } from "./pageSectionFields";
import { HiMiniCreditCard, HiNewspaper } from "react-icons/hi2";

// Configuration flag to bypass the 2MB image upload limit.
// Set to true to allow uploading images heavier than 2MB.
export const ALLOW_HEAVY_IMAGES = false;

export type FieldType =
  | "text"
  | "hidden"
  | "number"
  | "textarea"
  | "image"
  | "select"
  | "multiselect"
  | "toggle"
  | "color"
  | "date"
  | "email"
  | "url"
  | "video"
  | "file"
  | "textEditor"
  | "phone"
  | "repeater";

export interface FieldOption {
  label: string;
  value: string;
}

export interface FormField {
  name: string;
  label: string;
  type: FieldType;
  accept?: string;
  placeholder?: string | string[];
  rows?: number;
  section?: string;
  required?: boolean;
  options?: FieldOption[]; // for select / multiselect
  dynamicSource?: string; // key from ADMIN_SECTION_REGISTRY to fetch options from
  customEndpoint?: string; // custom endpoint to fetch options from
  searchEndpoint?: string; // API endpoint for autocomplete/search
  dependsOn?: string; // field name that this field depends on
  hint?: string;
  hideInDisplay?: boolean;
  excludeFromPayload?: boolean; // If true, field value will not be sent to backend
  excludeFromTable?: boolean; // If true, field will not be shown as a column in tables
  showIf?:
    | {
        field: string;
        value: any;
      }
    | ((formValues: any) => boolean);
  excludeExisting?: boolean; // If true, filter out options that already exist in the database (requires dynamicSource)
  labelField?: string; // Field to use as label for dynamic select
  valueField?: string; // Field to use as value for dynamic select
  defaultValue?: any;
  colSpan?: string;
  repeaterFields?: FormField[];
  addButtonText?: string;
  maxItems?: number;
  minItems?: number;
  isFlatArray?: boolean;
  disabled?: boolean;
  disabledInEdit?: boolean;
  excludeInEdit?: boolean; // If true, omitted from payload (and not validated/shown) in edit mode
  noSpecialChar?: boolean;
  allowHeavy?: boolean;
  maxSize?: number;
  emptyOptionText?: string;
  allowEmpty?: boolean;
  clearable?: boolean;
  min?: number;
  max?: number;
  step?: number | string;
  syncTo?: string | string[];
}

export interface ListColumn {
  key: string;
  title: string;
  /** dot-path into the row object, e.g. "name" or "meta.title" */
  dataKey: string;
  badge?: boolean; // render as a pill badge
  truncate?: boolean;
  isAction?: boolean; // If true, render as an action button
  linkTemplate?: string; // Template for action URL, e.g. "/admin/project/{id}"
  showIcon?: boolean; // Whether to show a plus icon (for action buttons)
  type?: string; // Optional type for specialized rendering
  isLink?: boolean; // If true, render cell content as a clickable link
  linkTextType?: "url" | "pageName";
  render?: (row: any, index?: number) => React.ReactNode;
  payloadKey?: string;
}

export interface ViewField {
  key: string;
  title: string;
  dataKey: string;
  type?: string;
  truncate?: boolean;
  badge?: boolean;
}

export interface FilterConfig {
  name: string;
  label: string;
  options?: { label: string; value: string }[];
  dynamicSource?: string;
  customEndpoint?: string;
  labelField?: string;
  valueField?: string;
}

export interface MappingConfig {
  assignedEndpoint: string;
  unassignedEndpoint: string;
  assignEndpoint: string;
  unassignEndpoint: string;
  payloadParentKey: string;
  payloadChildKey: string;
  title: string;
  parentTitleKey?: string;
  availableTitle: string;
  currentTitle: string;
  searchPlaceholder?: string;
  noAvailableMessage?: string;
  noMappedMessage?: string;
  confirmModalTitle?: string;
  confirmModalMessage?: string;
  childObjectKey?: string;
  childNameKey?: string;
  childIdKey?: string;
}

export interface AdminSectionConfig {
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
  mapping?: MappingConfig;
  viewFields?: ViewField[];
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION CONFIGS
// ─────────────────────────────────────────────────────────────────────────────

const PLATTER: AdminSectionConfig = {
  title: "Platter",
  noun: "platters",
  endpoint: "/admin/platter",
  icon: HiOutlineCollection,
  listColumns: [
    { key: "name", title: "Name", dataKey: "name" },
    { key: "image", title: "Image", dataKey: "deskopImage" },
    { key: "sequence", title: "Sequence", dataKey: "seq" },
    {
      key: "viewprojects",
      title: "View Projects",
      dataKey: "viewprojects",
      isAction: true,
      showIcon: false,
      linkTemplate: "/admin/project?platterId={id}",
    },
  ],
  fields: [
    {
      name: "name",
      label: "Name",
      type: "text",
      placeholder: "Residential",
      section: "Basic Information",
      required: true,
    },

    {
      name: "title.tagLine",
      label: "Page TagLine",
      type: "text",
      placeholder: "THE RAGHAVA PORTFOLIO",
      section: "Basic Information",
    },
    {
      name: "title.main",
      label: "Main Heading",
      type: "text",
      placeholder: "EVERY PROJECT",
      section: "Basic Information",
      colSpan: "w-[48%]",
    },
    {
      name: "title.sub",
      label: "Sub Heading",
      type: "text",
      placeholder: "HAS A POINT OF VIEW",
      section: "Basic Information",
      colSpan: "w-[48%]",
    },

    {
      name: "description.main",
      label: "Description",
      type: "textarea",
      placeholder: "Different expressions of design, brought together by on...",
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
  displaySearch: true,
};

const PROJECT_CATEGORY: AdminSectionConfig = {
  title: "Project Categories",
  noun: "project-categories",
  endpoint: "/admin/project-category",
  icon: HiOutlineCollection,
  hideInSidebar: true,
  listColumns: [
    { key: "name", title: "Title", dataKey: "title" },
    { key: "altText", title: "Alt Text", dataKey: "alt" },
    { key: "status", title: "Status", dataKey: "status" },
    { key: "image", title: "Image", dataKey: "files.desktop_image" },
    { key: "sequence", title: "Sequence", dataKey: "seq" },
    {
      key: "projectCategorySection",
      title: "Category Section",
      dataKey: "projectCategorySection",
      isAction: true,
      linkTemplate: "/admin/project-category-sections?projectId={id}",
    },
  ],
  fields: [
    {
      name: "platterId",
      label: "Select Platter",
      type: "select",
      customEndpoint: "admin/platter",
      labelField: "name",
      section: "Basic Information",
      required: true,
      colSpan: "w-[40%]",
    },
    {
      name: "title",
      label: "Name",
      type: "text",
      placeholder: "espania-1, tuscan-city",
      section: "Basic Information",
      colSpan: "w-[56%]",
      required: true,
    },

    {
      name: "alt",
      label: "Alt Text",
      type: "text",
      section: "SEO Settings",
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
      section: "SEO Section",
    },
    {
      type: "textarea",
      name: "seoTags.bodyData",
      label: "Body Data",
      section: "SEO Section",
    },
    {
      name: "watermark",
      label: "Watermark Text",
      type: "text",
      section: "Images",
    },
    // ---------------- FILES ----------------
    {
      name: "desktop_image",
      label: "Desktop Image",
      type: "image",
      section: "Images",
      hint: "Recommended: 1440x778. Format: WebP. Max: 800KB",
    },

    {
      name: "mobile_image",
      label: "Mobile Image",
      type: "image",
      section: "Images",
      hint: "Recommended: 9:16 Aspect Ratio. Format: WebP. Max: 500KB",
    },
  ],
  displaySearch: true,
  mapping: {
    assignedEndpoint: "/admin/typologymapping/{id}/subtypes",
    unassignedEndpoint: "/admin/typologymapping/{id}/unassigned-subtypes",
    assignEndpoint: "/admin/typologymapping",
    unassignEndpoint: "/admin/typologymapping/{id}/subtypes/{childId}",
    payloadParentKey: "typologyId",
    payloadChildKey: "subTypologyId",
    title: "Manage Sub-Typologies",
    availableTitle: "Available Sub-Typologies",
    currentTitle: "Current Mappings",
    searchPlaceholder: "Search sub-typologies...",
    noAvailableMessage: "No sub-typologies available",
    noMappedMessage: "No sub-typologies mapped yet",
    confirmModalTitle: "Unassign Sub-Typology?",
    confirmModalMessage: "This will remove the mapping for this sub-typology.",
    childObjectKey: "subTypology",
    childNameKey: "name",
    childIdKey: "id",
  },
};

const PROJECT_STATUS: AdminSectionConfig = {
  title: "Project Status",
  noun: "statuses",
  icon: HiOutlineChartPie,
  endpoint: "/admin/project-status",
  listColumns: [
    { key: "name", title: "Name", dataKey: "name" },
    { key: "status", title: "Status", dataKey: "status" },
    { key: "sequence", title: "Sequence", dataKey: "seq" },
  ],
  fields: [
    {
      name: "name",
      label: "Name",
      type: "text",
      section: "General Information",
      required: true,
    },
  ],
  displaySearch: true,
  mapping: {
    assignedEndpoint: "/admin/typologymapping/{id}/subtypes",
    unassignedEndpoint: "/admin/typologymapping/{id}/unassigned-subtypes",
    assignEndpoint: "/admin/typologymapping",
    unassignEndpoint: "/admin/typologymapping/{id}/subtypes/{childId}",
    payloadParentKey: "typologyId",
    payloadChildKey: "subTypologyId",
    title: "Manage Sub-Typologies",
    availableTitle: "Available Sub-Typologies",
    currentTitle: "Current Mappings",
    searchPlaceholder: "Search sub-typologies...",
    noAvailableMessage: "No sub-typologies available",
    noMappedMessage: "No sub-typologies mapped yet",
    confirmModalTitle: "Unassign Sub-Typology?",
    confirmModalMessage: "This will remove the mapping for this sub-typology.",
    childObjectKey: "subTypology",
    childNameKey: "name",
    childIdKey: "id",
  },
};

const TYPOLOGY: AdminSectionConfig = {
  title: "Typology",
  noun: "typologies",
  icon: HiOutlineCollection,
  endpoint: "/admin/typology",
  listColumns: [
    { key: "name", title: "Name", dataKey: "name" },
    {
      key: "add_sub_typology",
      title: "Add Sub Typology",
      dataKey: "add_sub_typology",
      isAction: true,
      showIcon: true,
      linkTemplate: "/admin/{slug}/{id}/mapping",
    },
  ],
  fields: [
    {
      name: "name",
      label: "Name",
      type: "text",
      placeholder: "Apartments, Plots",
      section: "Basic Information",
      required: true,
    },
  ],
  displaySearch: true,
  mapping: {
    assignedEndpoint: "/admin/typologymapping/{id}/subtypes",
    unassignedEndpoint: "/admin/typologymapping/{id}/unassigned-subtypes",
    assignEndpoint: "/admin/typologymapping",
    unassignEndpoint: "/admin/typologymapping/{id}/subtypes/{childId}",
    payloadParentKey: "typologyId",
    payloadChildKey: "subTypologyId",
    title: "Manage Sub-Typologies",
    availableTitle: "Available Sub-Typologies",
    currentTitle: "Current Mappings",
    searchPlaceholder: "Search sub-typologies...",
    noAvailableMessage: "No sub-typologies available",
    noMappedMessage: "No sub-typologies mapped yet",
    confirmModalTitle: "Unassign Sub-Typology?",
    confirmModalMessage: "This will remove the mapping for this sub-typology.",
    childObjectKey: "subTypology",
    childNameKey: "name",
    childIdKey: "id",
  },
};

const SUBTYPOLOGY: AdminSectionConfig = {
  title: "Sub-Typology",
  noun: "sub-typologies",
  icon: HiOutlineCollection,
  endpoint: "/admin/subtypology",
  listColumns: [
    { key: "name", title: "Name", dataKey: "name" },
    // { key: "sequence", title: "Sequence", dataKey: "seq" },
  ],
  fields: [
    {
      name: "name",
      label: "Name",
      type: "text",
      placeholder: "2 BHK",
      section: "Basic Information",
      required: true,
    },
  ],
  displaySearch: true,
  mapping: {
    assignedEndpoint: "/admin/typologymapping/{id}/subtypes",
    unassignedEndpoint: "/admin/typologymapping/{id}/unassigned-subtypes",
    assignEndpoint: "/admin/typologymapping",
    unassignEndpoint: "/admin/typologymapping/{id}/subtypes/{childId}",
    payloadParentKey: "typologyId",
    payloadChildKey: "subTypologyId",
    title: "Manage Sub-Typologies",
    availableTitle: "Available Sub-Typologies",
    currentTitle: "Current Mappings",
    searchPlaceholder: "Search sub-typologies...",
    noAvailableMessage: "No sub-typologies available",
    noMappedMessage: "No sub-typologies mapped yet",
    confirmModalTitle: "Unassign Sub-Typology?",
    confirmModalMessage: "This will remove the mapping for this sub-typology.",
    childObjectKey: "subTypology",
    childNameKey: "name",
    childIdKey: "id",
  },
};

const SOCIALLINKS: AdminSectionConfig = {
  title: "Social Links",
  noun: "social-links",
  icon: HiOutlineShare,
  endpoint: "/admin/social-links",
  listColumns: [
    { key: "key", title: "Name", dataKey: "key" },
    { key: "socialLink", title: "Url", dataKey: "socialLink", isLink: true },
    { key: "seq", title: "Seq", dataKey: "seq" },
    { key: "status", title: "Status", dataKey: "status" },
  ],
  fields: [
    {
      name: "key",
      label: "Name",
      type: "select",
      dynamicSource: "socialLinks",
      excludeExisting: true,
      labelField: "key",
      valueField: "key",
      section: "Basic Information",
      options: [
        { label: "Facebook", value: "facebook" },
        { label: "Instagram", value: "instagram" },
        { label: "X (Twitter)", value: "x" },
        { label: "YouTube", value: "youtube" },
        { label: "LinkedIn", value: "linkedin" },
      ],
      colSpan: "w-[40%]",
      required: true,
      disabledInEdit: true,
    },
    {
      name: "socialLink",
      label: "URL",
      type: "text",
      placeholder: "https://www.google.com",
      section: "Basic Information",
      required: true,
      colSpan: "w-[54%]",
    },
  ],
  displaySearch: true,
  mapping: {
    assignedEndpoint: "/admin/typologymapping/{id}/subtypes",
    unassignedEndpoint: "/admin/typologymapping/{id}/unassigned-subtypes",
    assignEndpoint: "/admin/typologymapping",
    unassignEndpoint: "/admin/typologymapping/{id}/subtypes/{childId}",
    payloadParentKey: "typologyId",
    payloadChildKey: "subTypologyId",
    title: "Manage Sub-Typologies",
    availableTitle: "Available Sub-Typologies",
    currentTitle: "Current Mappings",
    searchPlaceholder: "Search sub-typologies...",
    noAvailableMessage: "No sub-typologies available",
    noMappedMessage: "No sub-typologies mapped yet",
    confirmModalTitle: "Unassign Sub-Typology?",
    confirmModalMessage: "This will remove the mapping for this sub-typology.",
    childObjectKey: "subTypology",
    childNameKey: "name",
    childIdKey: "id",
  },
};

const ENQUIRY: AdminSectionConfig = {
  title: "Contact Us",
  noun: "contact",
  icon: HiOutlineCollection,
  endpoint: "/admin/enquiry",
  hideInSidebar: true,
  listColumns: [
    { key: "name", title: "Name", dataKey: "name" },
    { key: "email", title: "Email", dataKey: "email" },
    { key: "createdAt", title: "Date", dataKey: "createdAt" },
    { key: "mobile", title: "Mobile", dataKey: "mobile" },
    { key: "message", title: "Message", dataKey: "message" },
  ],
  viewFields: [
    { key: "name", title: "Name", dataKey: "name" },
    { key: "email", title: "Email", dataKey: "email" },
    { key: "mobile", title: "Mobile", dataKey: "mobile" },
    { key: "createdAt", title: "Date", dataKey: "createdAt" },

    { key: "message", title: "Message", dataKey: "message" },
  ],
  fields: [],
  displaySearch: true,
  mapping: {
    assignedEndpoint: "/admin/typologymapping/{id}/subtypes",
    unassignedEndpoint: "/admin/typologymapping/{id}/unassigned-subtypes",
    assignEndpoint: "/admin/typologymapping",
    unassignEndpoint: "/admin/typologymapping/{id}/subtypes/{childId}",
    payloadParentKey: "typologyId",
    payloadChildKey: "subTypologyId",
    title: "Manage Sub-Typologies",
    availableTitle: "Available Sub-Typologies",
    currentTitle: "Current Mappings",
    searchPlaceholder: "Search sub-typologies...",
    noAvailableMessage: "No sub-typologies available",
    noMappedMessage: "No sub-typologies mapped yet",
    confirmModalTitle: "Unassign Sub-Typology?",
    confirmModalMessage: "This will remove the mapping for this sub-typology.",
    childObjectKey: "subTypology",
    childNameKey: "name",
    childIdKey: "id",
  },
};

const PROJECT_ENQUIRY: AdminSectionConfig = {
  title: "Project Enquiry",
  noun: "Leasing",
  icon: HiOutlineCollection,
  endpoint: "/admin/enquiry/projects",
  hideInSidebar: true,
  listColumns: [
    { key: "name", title: "Name", dataKey: "name" },
    {
      key: "projectName",
      title: "Project Name",
      dataKey: "project.projectName",
    },
    { key: "mobile", title: "Mobile", dataKey: "mobile" },
    // { key: "createdAt", title: "Date", dataKey: "createdAt" },
    // { key: "message", title: "Message", dataKey: "message" },
    // {
    //   key: "path",
    //   title: "Page URL",
    //   dataKey: "project.slug",
    //   isLink: true,
    //   linkTextType: "pageName",
    // },
  ],
  viewFields: [
    { key: "name", title: "Name", dataKey: "name" },
    // { key: "email", title: "Email", dataKey: "email" },
    { key: "mobile", title: "Mobile", dataKey: "mobile" },
    { key: "createdAt", title: "Date", dataKey: "createdAt" },
    // { key: "path", title: "Page URL", dataKey: "path" },
    {
      key: "project.projectName",
      title: "Project Name",
      dataKey: "project.projectName",
    },
    // { key: "message", title: "Message", dataKey: "message" },
  ],
  fields: [],
  displaySearch: true,
  mapping: {
    assignedEndpoint: "/admin/typologymapping/{id}/subtypes",
    unassignedEndpoint: "/admin/typologymapping/{id}/unassigned-subtypes",
    assignEndpoint: "/admin/typologymapping",
    unassignEndpoint: "/admin/typologymapping/{id}/subtypes/{childId}",
    payloadParentKey: "typologyId",
    payloadChildKey: "subTypologyId",
    title: "Manage Sub-Typologies",
    availableTitle: "Available Sub-Typologies",
    currentTitle: "Current Mappings",
    searchPlaceholder: "Search sub-typologies...",
    noAvailableMessage: "No sub-typologies available",
    noMappedMessage: "No sub-typologies mapped yet",
    confirmModalTitle: "Unassign Sub-Typology?",
    confirmModalMessage: "This will remove the mapping for this sub-typology.",
    childObjectKey: "subTypology",
    childNameKey: "name",
    childIdKey: "id",
  },
};

const CHANNELPARTNER: AdminSectionConfig = {
  title: "Channel Partner",
  noun: "enquiries",
  icon: HiOutlineCollection,
  endpoint: "/admin/enquiry/channel-partner",
  hideInSidebar: true,
  listColumns: [
    { key: "name", title: "Name", dataKey: "name" },
    { key: "email", title: "Email", dataKey: "email" },
    { key: "createdAt", title: "Date", dataKey: "createdAt" },
    { key: "mobile", title: "Mobile", dataKey: "mobile" },
    { key: "message", title: "Message", dataKey: "message" },
  ],
  viewFields: [
    { key: "name", title: "Name", dataKey: "name" },
    { key: "email", title: "Email", dataKey: "email" },
    { key: "mobile", title: "Mobile", dataKey: "mobile" },
    { key: "createdAt", title: "Date", dataKey: "createdAt" },
    { key: "message", title: "Message", dataKey: "message" },
    { key: "reraNumber", title: "RERA Number", dataKey: "reraNumber" },
    {
      key: "dealer.dealerName",
      title: "Dealer Name",
      dataKey: "dealer.dealerName",
    },
    {
      key: "dealer.address",
      title: "Dealer Address",
      dataKey: "dealer.address",
    },
  ],
  fields: [],
  displaySearch: true,
  mapping: {
    assignedEndpoint: "/admin/typologymapping/{id}/subtypes",
    unassignedEndpoint: "/admin/typologymapping/{id}/unassigned-subtypes",
    assignEndpoint: "/admin/typologymapping",
    unassignEndpoint: "/admin/typologymapping/{id}/subtypes/{childId}",
    payloadParentKey: "typologyId",
    payloadChildKey: "subTypologyId",
    title: "Manage Sub-Typologies",
    availableTitle: "Available Sub-Typologies",
    currentTitle: "Current Mappings",
    searchPlaceholder: "Search sub-typologies...",
    noAvailableMessage: "No sub-typologies available",
    noMappedMessage: "No sub-typologies mapped yet",
    confirmModalTitle: "Unassign Sub-Typology?",
    confirmModalMessage: "This will remove the mapping for this sub-typology.",
    childObjectKey: "subTypology",
    childNameKey: "name",
    childIdKey: "id",
  },
};

const CITIES: AdminSectionConfig = {
  title: "Cities",
  noun: "statuses",
  icon: HiOutlineChartPie,
  endpoint: "/admin/cities",
  listColumns: [
    { key: "name", title: "Name", dataKey: "name" },
    { key: "status", title: "Status", dataKey: "status" },
    { key: "sequence", title: "Sequence", dataKey: "seq" },
  ],
  fields: [
    {
      name: "name",
      label: "Name",
      type: "text",
      section: "General Information",
      required: true,
    },
  ],
  displaySearch: true,
};

const PROJECT_SPECIFICATION_TABS: AdminSectionConfig = {
  title: "Project Specification Tabs",
  noun: "spec_tab_list",
  hideInSidebar: true,
  icon: HiOutlineChartPie,
  endpoint: "/admin/project-specification-tab",
  listColumns: [
    { key: "name", title: "Name", dataKey: "name" },
    { key: "description", title: "Description", dataKey: "description" },
    { key: "status", title: "Status", dataKey: "status" },
    { key: "sequence", title: "Sequence", dataKey: "seq" },
    {
      key: "add Tabs",
      title: "Add Tab List",
      dataKey: "add_spec_tab_list",
      isAction: true,
      linkTemplate:
        "/admin/specification_tab_list?tabId={id}&specificationId={specificationId}",
    },
  ],
  fields: [
    {
      name: "projectId",
      label: "",
      type: "hidden",
      section: "General Information",
      excludeInEdit: true,
    },
    {
      name: "specificationId",
      label: "",
      type: "hidden",
      section: "General Information",
      excludeInEdit: true,
    },
    {
      name: "name",
      label: "Name",
      type: "text",
      section: "General Information",
      required: true,
    },
  ],
  displaySearch: false,
};

const PROJECT_SPECIFICATION_TAB_LIST: AdminSectionConfig = {
  title: "Specification Tabs",
  noun: "spec_tabs",
  hideInSidebar: true,
  icon: HiOutlineChartPie,
  endpoint: "/admin/project-specification-detail",
  listColumns: [
    { key: "name", title: "Name", dataKey: "title" },
    { key: "description", title: "Description", dataKey: "description" },
    // { key: "status", title: "Status", dataKey: "status" },
    { key: "sequence", title: "Sequence", dataKey: "seq" },
  ],
  fields: [
    {
      name: "tabId",
      label: "",
      type: "hidden",
      section: "General Information",
      excludeInEdit: true,
    },
    {
      name: "specificationId",
      label: "",
      type: "hidden",
      section: "General Information",
      excludeInEdit: true,
    },
    {
      name: "title",
      label: "Title",
      type: "text",
      section: "General Information",
      required: true,
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      section: "General Information",
      required: true,
    },
  ],
  displaySearch: false,
};

const PROJECT_TOWERS: AdminSectionConfig = {
  title: "Project Towers",
  noun: "project_towers",
  icon: HiOutlineChartPie,
  endpoint: "/admin/project-tower",
  listColumns: [
    { key: "name", title: "Name", dataKey: "name" },
    { key: "sequence", title: "Sequence", dataKey: "seq" },
  ],
  fields: [
    // {
    //   name: "projectId",
    //   label: "Select Project",
    //   type: "select",
    //   customEndpoint: "/admin/project/filter-list",
    //   labelField: "projectName",
    //   valueField: "id",
    //   section: "General Information",
    //   excludeInEdit: true,
    //   colSpan: "w-[48%]",
    // },

    {
      name: "name",
      label: "Tower Name",
      type: "text",
      placeholder: "Tower 1, Tower 2, Tower 3",
      section: "General Information",
      required: true,
      colSpan: "w-[48%]",
    },
  ],
  displaySearch: false,
};

export const ADMIN_SECTION_REGISTRY: Record<string, AdminSectionConfig> = {
  platter: PLATTER,
  project: PROJECT,
  pages: PAGE_BASIC_DETAILS,
  blogs: MANAGE_BLOGS,
  timeline: MANAGE_TIMELINE,
  // "media-coverage-categories": MEDIA_COVERAGE_CATEGORIES,
  "project-categories": PROJECT_CATEGORY,
  // "platter-typology": PLATTER_TYPOLOGY,
  "project-status": PROJECT_STATUS,
  typology: TYPOLOGY,
  subtypology: SUBTYPOLOGY,
  city: CITIES,
  specification_tabs: PROJECT_SPECIFICATION_TABS,
  specification_tab_list: PROJECT_SPECIFICATION_TAB_LIST,
  "project-towers": PROJECT_TOWERS,
  // Enquiries
  enquiries: ENQUIRY,
  "project-enquiry": PROJECT_ENQUIRY,
  "channel-partner": CHANNELPARTNER,
  projectSections: DEFAULT_PROJECT_SECTION_FIELDS,
  pageSections: DEFAULT_PAGE_SECTION_FIELDS,
  socialLinks: SOCIALLINKS,
};

export function getSectionConfig(slug: string): AdminSectionConfig {
  const config = ADMIN_SECTION_REGISTRY[slug];
  if (!config) {
    throw new Error(
      `[adminConfig] No config found for slug "${slug}". ` +
        `Register it in ADMIN_SECTION_REGISTRY.`,
    );
  }
  return config;
}
