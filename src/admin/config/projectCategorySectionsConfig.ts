import { FormField, ListColumn } from "./adminConfig";
import { SectionDefinition } from "./pageSectionFields";

export const PROJECT_CATEGORY_SECTIONS: Record<string, SectionDefinition> = {
  overview: {
    name: "Overview",
    layout: "split",
    fields: [
      {
        name: "title.main",
        label: "Main Title",
        type: "text",
        placeholder: "Enter Main Title",
        section: "Basic Information",
        required: true,
      },
      {
        name: "description.short",
        label: "Short Description",
        type: "textarea",
        placeholder: "Enter Short Description",
        section: "Basic Information",
      },
      {
        name: "image",
        label: "Image",
        type: "image",
        section: "Basic Information",
        hint: "Format: WebP. Max: 800KB",
        colSpan: "w-[60%]",
      },
      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        section: "Basic Information",
        colSpan: "w-[28%]",
      },
    ],
  },
  location: {
    name: "Location",
    layout: "full",
    fields: [
      {
        name: "title.main",
        label: "Main Title",
        type: "text",
        placeholder: "Enter Main Title",
        section: "Basic Information",
        required: true,
      },
      {
        name: "description.short",
        label: "Short Description",
        type: "textarea",
        placeholder: "Enter Short Description",
        section: "Basic Information",
      },
      {
        name: "image",
        label: "Image",
        type: "image",
        section: "Basic Information",
        hint: "Format: WebP. Max: 800KB",
        colSpan: "w-[60%]",
      },
      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        section: "Basic Information",
        colSpan: "w-[28%]",
      },
    ],
  },
};

// Generates the registry for dropdowns
export const PROJECT_CATEGORY_SECTION_REGISTRY = Object.entries(
  PROJECT_CATEGORY_SECTIONS,
).map(([type, def]) => ({
  id: type,
  name: def.name,
  type: type,
  excludeDefaultFields: def.excludeDefaultFields,
}));

// Generates the fields for forms
export const PROJECT_CATEGORY_SECTION_FIELDS = Object.entries(
  PROJECT_CATEGORY_SECTIONS,
).reduce(
  (acc, [type, def]) => {
    acc[type] = def.fields;
    return acc;
  },
  {} as Record<string, FormField[]>,
);

export const DEFAULT_PROJECT_CATEGORY_SECTION_FIELDS = {
  listColumns: [
    { key: "type", title: "Type", dataKey: "type" },
    { key: "title", title: "Title", dataKey: "title.main" },
    { key: "status", title: "Status", dataKey: "status" },
    { key: "sequence", title: "Sequence", dataKey: "seq" },
  ] as ListColumn[],
};
