import {
  HiOutlineCollection,
  HiOutlineMenuAlt1,
  HiOutlineNewspaper,
} from "react-icons/hi";
import {
  FormField,
  ListColumn,
  FilterConfig,
  AdminSectionConfig,
} from "./adminConfig";

export interface SectionDefinition {
  name: string;
  fields: FormField[];
  listFields?: FormField[];
  excludeDefaultFields?: boolean;
  endpoint?: string;
  tableDataApi?: string;
  layout?: "split" | "full";
  queryParams?: Record<string, any>;
  customActions?: {
    label: string;
    linkTemplate: string;
    showIcon?: boolean;
  }[];
  listColumns?: ListColumn[];
  allowHeavy?: boolean;
  maxSize?: number;
  filters?: FilterConfig[];
  displaySearch?:
    | boolean
    | ((context: {
        activeFilters: Record<string, string>;
        pagination?: { total: number; page: number; limit: number };
        items?: any[];
        pageId?: string;
        pageData?: any;
      }) => boolean);
}

export const HOME_SECTIONS: Record<string, SectionDefinition> = {
  home_overview: {
    name: "Home Overview",
    endpoint: "admin/page-content-details-by-type",
    tableDataApi: "admin/page-content-details-by-type/type/home_manifesto",
    fields: [
      {
        name: "title.main",
        label: "Main Heading",
        type: "text",
        placeholder: "the enchanters",
        section: "Basic Information",
        required: true,
      },
      {
        name: "title.sub",
        label: "Sub Heading",
        type: "text",
        placeholder: "of the",
        section: "Basic Information",
        required: true,
        colSpan: "w-[48%]",
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "rare",
        section: "Basic Information",
        colSpan: "w-[48%]",
        required: true,
      },
      {
        name: "description.short",
        label: "Description",
        type: "textarea",
        placeholder:
          "We envision a world where architecture inspires, experiences...",
        section: "Basic Information",
      },
    ],
    listFields: [
      {
        name: "type",
        label: "",
        type: "hidden",
        section: "Basic Information",
        defaultValue: "home_manifesto",
      },
      {
        name: "title.main",
        label: "Main Heading",
        type: "text",
        placeholder: "ESSENCE, FORM, LEGACY",
        section: "Basic Information",
        required: true,
      },
      {
        name: "title.short",
        label: "Short Heading",
        type: "text",
        placeholder: "Beyond Existence, Beyond Function, Beyond Lifetimes",
        section: "Basic Information",
        required: true,
      },
      {
        name: "alt",
        label: "",
        type: "text",
        placeholder: "Image Alt Text",
        section: "Media",
      },
      {
        name: "image",
        label: "Image",
        type: "image",
        placeholder: "Beyond Existence, Beyond Function, Beyond Lifetimes",
        section: "Media",
        required: true,
      },
    ],
    listColumns: [
      {
        dataKey: "title.main",
        title: "Title",
        key: "title.main",
      },
      {
        dataKey: "title.short",
        title: "Short Title",
        key: "title.short",
      },
      { key: "seq", title: "Seq", dataKey: "seq" },
      { key: "status", title: "Status", dataKey: "status" },
    ],
  },
  home_characters: {
    name: "Home Characters",
    endpoint: "admin/page-content-details-by-type",
    tableDataApi: "admin/page-content-details-by-type/type/home_characters",
    fields: [
      {
        name: "title.main",
        label: "Section Heading",
        type: "text",
        placeholder: "Home Characters",
        section: "Basic Information",
        required: true,
      },
    ],
    listFields: [
      {
        name: "type",
        label: "",
        type: "hidden",
        section: "Basic Information",
        defaultValue: "home_characters",
      },
      {
        name: "title.topLine",
        label: "Top Heading",
        type: "text",
        placeholder: "The Provocateur, The Connoissuer, etc.",
        section: "Basic Information",
        colSpan: "w-[48%]",
        required: true,
      },
      {
        name: "title.tagLine",
        label: "Short/Tagline Heading",
        type: "text",
        placeholder: "the leopard · nerve, the peacock · taste, etc.",
        section: "Basic Information",
        colSpan: "w-[48%]",
        required: true,
      },
      {
        name: "title.heading",
        label: "Main Heading",
        type: "text",
        placeholder:
          "“I’m not against the rule. I just want to know if it still deserves to exist.” The Leoperd, Nerve",
        section: "Basic Information",
        required: true,
      },

      {
        name: "alt",
        label: "",
        type: "text",
        placeholder: "Image Alt Text",
        section: "Media",
      },
      {
        name: "image",
        label: "Image",
        type: "image",
        placeholder: "Beyond Existence, Beyond Function, Beyond Lifetimes",
        section: "Media",
        required: true,
      },
    ],
    listColumns: [
      {
        dataKey: "title.topLine",
        title: "TopLine",
        key: "title.topLine",
      },
      {
        dataKey: "title.tagLine",
        title: "TagLine",
        key: "title.tagLine",
      },
      {
        dataKey: "title.heading",
        title: "Heading",
        key: "title.tagLine",
      },
      { key: "seq", title: "Seq", dataKey: "seq" },
      { key: "status", title: "Status", dataKey: "status" },
    ],
  },
};

export const ABOUT_SECTIONS: Record<string, SectionDefinition> = {
  about_overview: {
    name: "Overview",
    endpoint: "admin/page-content-details-by-type",
    tableDataApi:
      "admin/page-content-details-by-type/type/about_overview_details",
    fields: [
      {
        name: "title.tagLine",
        label: "Tagline",
        type: "text",
        placeholder: "About Raghava",
        section: "Basic Information",
        colSpan: "w-[48%]",
        required: true,
      },
      {
        name: "title.establish",
        label: "Establish",
        type: "text",
        placeholder: "EST. August 2021",
        section: "Basic Information",
        colSpan: "w-[48%]",
        required: true,
      },
      {
        name: "title.main",
        label: "Main Heading",
        type: "text",
        placeholder: "A Story",
        section: "Large or Cursive Heading",
        required: true,
      },
      {
        name: "title.sub",
        label: "Sub Heading",
        type: "text",
        placeholder: "Shaped By",
        section: "Large or Cursive Heading",
        required: true,
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "Character",
        section: "Large or Cursive Heading",
        required: true,
      },
    ],

    listFields: [
      {
        name: "type",
        label: "",
        type: "hidden",
        colSpan: "w-[100%]",
        defaultValue: "about_overview_details",
        section: "Genral Information",
      },
      {
        name: "title.main",
        label: "Image description",
        type: "textarea",
        colSpan: "w-[100%]",
        section: "Genral Information",
      },
      {
        name: "image",
        label: "Upload Image",
        type: "image",
        section: "Images",
      },
    ],
    listColumns: [
      { key: "title", title: "Title", dataKey: "title.main" },
      { key: "image", title: "Image", dataKey: "files.image" },
      { key: "status", title: "Status", dataKey: "status" },
      { key: "sequence", title: "Sequence", dataKey: "seq" },
    ],
  },

  about_instinc: {
    name: "About Guide/instinc Data",
    fields: [
      {
        name: "title.main",
        label: "Main Heading",
        type: "text",
        placeholder: "A BRAND",
        section: "Genral Info",
        required: true,
      },
      {
        name: "title.sub",
        label: "Sub Heading",
        type: "text",
        placeholder: "GUIDED BY",
        section: "Genral Info",
        required: true,
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "instinct",
        section: "Genral Info",
        required: true,
      },
      {
        name: "description.main",
        label: "Description",
        type: "textarea",
        placeholder: "instinct",
        section: "Genral Info",
        required: true,
      },
      {
        name: "desktopImage",
        label: "Desktop Image",
        type: "image",
        placeholder: "Character",
        section: "Media",
        required: true,
      },
      {
        name: "mobileImage",
        label: "Desktop Image",
        type: "image",
        placeholder: "Character",
        section: "Media",
      },
    ],
  },

  vision_mission: {
    name: "Vision & Mission",
    // endpoint: "admin/page-sections",
    // tableDataApi: "admin/page-sections?slug=about",
    fields: [
      {
        name: "title",
        label: "Tagline",
        type: "text",
        placeholder: "THE DIRECTION WE BELIEVE IN",
        colSpan: "w-full",
        required: true,
      },
      {
        name: "list",
        label: "",
        type: "repeater",
        addButtonText: "Add Counter",
        minItems: 2,
        maxItems: 2,
        defaultValue: [
          {
            title: "Vision",
            description: "",
          },
          {
            title: "Mission",
            description: "",
          },
        ],
        section: "General",
        colSpan: "w-full",
        repeaterFields: [
          {
            name: "title",
            label: "Title",
            type: "text",
            placeholder: "Vision",
            colSpan: "w-full",
            required: true,
          },
          {
            name: "description",
            label: "Description",
            type: "textarea",
            placeholder: "Enter description",
            colSpan: "w-full",
            required: true,
          },
        ],
      },
      {
        name: "charImage",
        label: "Tagline",
        type: "image",
        placeholder: "",
        colSpan: "w-full",
        section: "media",
      },
    ],

    listColumns: [
      { key: "title", title: "Title", dataKey: "title" },
      { key: "image", title: "Image", dataKey: "files.charImage" },
      { key: "status", title: "Status", dataKey: "status" },
      { key: "sequence", title: "Sequence", dataKey: "seq" },
    ],
  },

  about_manifesto: {
    name: "Our Manifesto",
    fields: [
      {
        name: "title.main",
        label: "Main Heading",
        type: "text",
        placeholder: "WHY SHOULD WE",
        section: "Large or Cursive Heading",
        required: true,
      },
      {
        name: "title.sub",
        label: "Sub Heading",
        type: "text",
        placeholder: "SEE THINGS",
        section: "Large or Cursive Heading",
        required: true,
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "Differently",
        section: "Large or Cursive Heading",
        required: true,
      },
      {
        name: "description.desc",
        label: "Description",
        type: "textarea",
        placeholder: "Character",
        section: "Large or Cursive Heading",
      },
      {
        name: "charImage",
        label: "Character Image",
        type: "image",
        placeholder: "",
        colSpan: "w-full",
        section: "Images",
        maxSize: 10 * 1024 * 1024, // 10MB in bytes
        hint: "MaxSize: 10MB",
      },
    ],
  },

  about_projects: {
    name: "About Projects",
    endpoint: "admin/page-content-details-by-type",
    tableDataApi: "admin/page-content-details-by-type/type/about_projects",
    fields: [
      {
        name: "title.main",
        label: "Main Heading",
        type: "text",
        placeholder: "WHAT SETS OUR",
        section: "Large or Cursive Heading",
        required: true,
      },
      {
        name: "title.sub",
        label: "Sub Heading",
        type: "text",
        placeholder: "APART",
        section: "Large or Cursive Heading",
        required: true,
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "Projects",
        section: "Large or Cursive Heading",
        required: true,
      },
    ],

    listFields: [
      {
        name: "type",
        label: "",
        type: "hidden",
        colSpan: "w-[100%]",
        defaultValue: "about_projects",
        section: "Genral Information",
      },
      {
        name: "title.tagLine",
        label: "Tagline",
        type: "text",
        placeholder: "Sky Bridge - LINQ",
        section: "Basic Information",
      },
      {
        name: "title.desc",
        label: "Description",
        type: "textarea",
        placeholder:
          "“An elevated connection that brings architecture and experience together”",
        section: "Basic Information",
      },

      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        section: "Images",
      },
      {
        name: "desktop",
        label: "Desktop Image",
        type: "image",
        section: "Images",
      },
      {
        name: "mobile",
        label: "Mobile Image",
        type: "image",
        section: "Images",
      },
    ],
    listColumns: [
      { key: "title", title: "Title", dataKey: "title.tagLine" },
      { key: "image", title: "Image", dataKey: "desktop" },
      { key: "status", title: "Status", dataKey: "status" },
      { key: "sequence", title: "Sequence", dataKey: "seq" },
    ],
  },
  about_timeline: {
    name: "About Us Timeline",
    fields: [
      {
        name: "title.main",
        label: "Main Heading",
        type: "text",
        placeholder: "A journey",
        section: "Basic Information",
        required: true,
      },
      {
        name: "title.sub",
        label: "Sub Heading",
        type: "text",
        placeholder: "Shaped By",
        section: "Basic Information",
        required: true,
        colSpan: "w-[48%]",
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "Time",
        section: "Basic Information",
        colSpan: "w-[48%]",
        required: true,
      },

      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        placeholder: "Enter Title",
        section: "Media",
      },

      {
        name: "charImage",
        label: "Character Image",
        type: "image",
        section: "Media",
      },
    ],
  },
};

export const MANAGE_TIMELINE: AdminSectionConfig = {
  title: "TimeLine",
  noun: "Timeline",
  endpoint: "/admin/timeline",
  icon: HiOutlineMenuAlt1,

  fields: [
    // Main Information
    {
      name: "title",
      label: "Title",
      type: "text",
      placeholder: "Enter Title",
      required: true,
      section: "Main Information",
      colSpan: "w-[68%]",
    },
    {
      name: "year",
      label: "Date/Year",
      type: "date",
      required: true,
      section: "Main Information",
      colSpan: "w-[28%]",
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      placeholder: "",
      required: true,
      section: "Main Information",
      colSpan: "w-[68%]",
    },
    {
      name: "desktopImage",
      label: "Timeline Image",
      type: "image",
      section: "Media",
    },
  ],
  listColumns: [
    { key: "title.main", title: "Title", dataKey: "title" },
    { key: "year", title: "Year", dataKey: "year", type: "date" },
    { key: "Image", title: "Image", dataKey: "desktopImage" },
    { key: "status", title: "Status", dataKey: "status" },
  ],

  displaySearch: true,
};

export const PROJECTS_SECTIONS: Record<string, SectionDefinition> = {
  projects_overview: {
    name: "Project Overview",
    // layout: "full",
    fields: [
      {
        name: "title.main",
        label: "Heading",
        type: "text",
        placeholder: "A Portfolio Built",
        section: "Large or Cursive Heading",
        colSpan: "w-[48%]",
        required: true,
      },
      {
        name: "title.sub",
        label: "Heading",
        type: "text",
        placeholder: "Living Experiences",
        section: "Large or Cursive Heading",
        colSpan: "w-[48%]",
        required: true,
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "for better",
        section: "Large or Cursive Heading",
        required: true,
      },
      {
        name: "description.desc",
        label: "Description",
        type: "textarea",
        placeholder: "",
        section: "Large or Cursive Heading",
      },
      {
        name: "charImage",
        label: "Character Image",
        type: "image",
        placeholder: "",
        colSpan: "w-full",
        section: "Images",
      },
    ],
  },
};

export const CAREER_SECTIONS: Record<string, SectionDefinition> = {
  career_overview: {
    name: "Career Overview",
    // layout: "full",
    fields: [
      {
        name: "title.main",
        label: "Heading",
        type: "text",
        placeholder: "ANYTHING",
        section: "Genral Info",
        colSpan: "w-[31%]",
        required: true,
      },
      {
        name: "title.sub",
        label: "Heading",
        type: "text",
        placeholder: "But",
        section: "Genral Info",
        colSpan: "w-[31%]",
        required: true,
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "Ordinary",
        section: "Genral Info",
        colSpan: "w-[31%]",
        required: true,
      },

      {
        name: "list",
        label: "",
        type: "repeater",
        addButtonText: "Add Counter",
        minItems: 2,
        maxItems: 2,
        defaultValue: [
          {
            title: "Perspective",
            heading: "SEE BEYOND THE GIVEN",
            description: "",
          },
          {
            title: "Creativity",
            heading: "REIMAGINE THE FAMILIAR",
            description: "",
          },
          {
            title: "Individuality",
            heading: "BRING YOUR OWN LENS",
            description: "",
          },
          {
            title: "Purpose",
            heading: "MAKE EVERY IDEA COUNT",
            description: "",
          },
        ],
        section: "Genral Info",
        colSpan: "w-full",
        repeaterFields: [
          {
            name: "title",
            label: "Title",
            type: "text",
            placeholder: "Vision",
            colSpan: "w-[48%]",
            required: true,
          },
          {
            name: "heading",
            label: "Heading",
            type: "text",
            placeholder: "",
            colSpan: "w-[48%]",
            required: true,
          },
          {
            name: "description",
            label: "Description",
            type: "textarea",
            placeholder: "Enter description",
            colSpan: "w-full",
            required: true,
          },
        ],
      },
      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        placeholder: "",
        section: "Images",
      },
      {
        name: "charImage",
        label: "Character Image",
        type: "image",
        placeholder: "",
        colSpan: "w-full",
        section: "Images",
      },
      {
        name: "sectionVideo",
        label: "Character Image",
        type: "video",
        placeholder: "",
        colSpan: "w-full",
        section: "Images",
      },
    ],
  },
  career_characters: {
    name: "Career Characters",
    endpoint: "admin/page-content-details-by-type",
    tableDataApi: "admin/page-content-details-by-type/type/career_characters",
    fields: [
      {
        name: "title.main",
        label: "Heading",
        type: "text",
        placeholder: "Characters",
        section: "Genral Info",
        required: true,
      },
    ],
    listFields: [
      {
        name: "type",
        label: "",
        type: "hidden",
        colSpan: "w-[100%]",
        defaultValue: "career_characters",
        section: "Genral Information",
      },
      {
        name: "title.heading",
        label: "Heading",
        type: "text",
        placeholder: "",
        section: "Basic Information",
      },
      {
        name: "title.desc",
        label: "Description",
        type: "textarea",
        placeholder: "",
        section: "Basic Information",
      },

      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        section: "Images",
      },
      {
        name: "desktop",
        label: "Desktop Image",
        type: "image",
        section: "Images",
      },
      {
        name: "mobile",
        label: "Mobile Image",
        type: "image",
        section: "Images",
      },
    ],
    listColumns: [
      { key: "title", title: "Heading", dataKey: "title.heading" },
      { key: "image", title: "Image", dataKey: "desktop" },
      { key: "status", title: "Status", dataKey: "status" },
      { key: "sequence", title: "Sequence", dataKey: "seq" },
    ],
  },
  career_jobs: {
    name: "Career Jobs",
    // layout: "full",
    endpoint: "admin/jobs",
    fields: [
      {
        name: "title.main",
        label: "Heading",
        type: "text",
        placeholder: "ANYTHING",
        section: "Genral Info",
        required: true,
      },
    ],
    listFields: [
      {
        name: "title",
        label: "Job Title",
        type: "text",
        placeholder: "Architect",
        section: "Genral Info",
        required: true,
        colSpan: "w-[48%]",
      },
      {
        name: "location",
        label: "Job Location",
        type: "text",
        placeholder: "Hydrabad",
        section: "Genral Info",
        colSpan: "w-[48%]",
      },
      {
        name: "jobTag",
        label: "Job Tag",
        type: "text",
        placeholder: "Design & Architecture, Design & Interior, etc.",
        section: "Genral Info",
        colSpan: "w-[48%]",
      },
      {
        name: "experience",
        label: "Experience",
        type: "text",
        placeholder: "5+, 8+",
        section: "Genral Info",
        colSpan: "w-[48%]",
      },
      {
        name: "qualification",
        label: "Qualification",
        type: "text",
        placeholder: "Any Graduate",
        section: "Genral Info",
        colSpan: "w-[48%]",
      },
      {
        name: "industryPreference",
        label: "Preference",
        type: "text",
        placeholder: "On-site (Corporate HQ)",
        section: "Genral Info",
        colSpan: "w-[48%]",
      },
      {
        name: "jobType",
        label: "Job Type",
        type: "text",
        placeholder: "Full Time, Part Time",
        section: "Genral Info",
        colSpan: "w-[48%]",
      },

      {
        name: "description",
        label: "Job Description",
        type: "textEditor",
        placeholder: "",
        section: "Genral Info",
      },
      {
        name: "jobImage",
        label: "Image",
        type: "image",
        section: "Media ",
      },
    ],
    listColumns: [
      {
        dataKey: "title",
        title: "Title",
        key: "title",
      },
      {
        dataKey: "location",
        title: "Location",
        key: "location",
      },
      {
        dataKey: "experience",
        title: "Experience",
        key: "experience",
      },
    ],
  },
  career_form: {
    name: "Career Form",
    // layout: "full",
    fields: [
      {
        name: "title.main",
        label: "Heading",
        type: "text",
        placeholder: "THE RIGHT OPPORTUNITY",
        section: "Genral Info",
        required: true,
      },
      {
        name: "title.sub",
        label: "Heading",
        type: "text",
        placeholder: "MIGHT",
        section: "Genral Info",
        colSpan: "w-[48%]",
        required: true,
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "Be You",
        section: "Genral Info",
        colSpan: "w-[48%]",
        required: true,
      },
      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        placeholder: "",
        section: "Images",
      },
      {
        name: "charImage",
        label: "Character Image",
        type: "image",
        placeholder: "",
        colSpan: "w-full",
        section: "Images",
      },
    ],
    listFields: [],
  },
};

export const MEDIA_CENTER: Record<string, SectionDefinition> = {
  "media-center-overview": {
    name: "Overview",
    endpoint: "admin/media-coverage",
    fields: [
      {
        name: "title.main",
        label: "Heading",
        type: "text",
        placeholder: "The Raghava Times",
        section: "Genral Info",
        required: true,
        colSpan: "w-[48%]",
      },
      {
        name: "title.tagLines",
        label: "Tags",
        type: "text",
        placeholder: "DESIGN · PERSPECTIVE · THE BUILT WORLD",
        section: "Genral Info",
        required: true,
        colSpan: "w-[48%]",
      },
      {
        name: "list",
        label: "",
        type: "repeater",
        addButtonText: "Add Counter",
        minItems: 1,
        section: "Small Headings",
        colSpan: "w-full",
        defaultValue: [
          {
            heading: "Raghava Media Center",
          },
          {
            heading: "Special Edition · No. 001",
          },
          {
            heading: "Hyderabad Edition",
          },
        ],
        repeaterFields: [
          {
            name: "heading",
            label: "",
            type: "text",
            placeholder: "",
            colSpan: "w-full",
            required: true,
          },
        ],
      },
      {
        name: "LeftChar",
        label: "Left Character Image",
        type: "image",
        section: "Media",
      },
      {
        name: "rightChar",
        label: "Right Character Image",
        type: "image",
        section: "Media",
      },
    ],
    listFields: [
      {
        name: "mediaType",
        label: "",
        type: "hidden",
        placeholder: "",
        section: "Genral Info",
        defaultValue: "online",
      },
      // {
      //   name: "category",
      //   label: "Choose News Category",
      //   type: "select",
      //   section: "Genral Info",
      //   dynamicSource: "media-coverage-categories",
      //   defaultValue: "all",
      //   colSpan: "w-[48%]",
      // },
      {
        name: "title",
        label: "Title",
        type: "text",
        placeholder: "Building A Different Perspective",
        section: "Genral Info",
        required: true,
        // colSpan: "w-[48%]",
      },
      {
        name: "link",
        label: "News Link",
        type: "text",
        placeholder: "https://www.hindustantimes.com/",
        section: "Genral Info",
        colSpan: "w-[70%]",
      },
      {
        name: "dateAt",
        label: "Published On",
        type: "date",
        placeholder: "24 April, 2026",
        section: "Genral Info",
        colSpan: "w-[24%]",
      },

      {
        name: "description",
        label: "Job Description",
        type: "textEditor",
        placeholder: "",
        section: "Genral Info",
      },
      {
        name: "alt",
        label: "Image Alt",
        type: "text",
        section: "Media ",
      },
      {
        name: "logo",
        label: "Logo Image",
        type: "image",
        section: "Media ",
      },
      {
        name: "desktopImage",
        label: "News Image",
        type: "image",
        section: "Media ",
      },
    ],
    listColumns: [
      {
        dataKey: "title",
        title: "Title",
        key: "title",
      },

      {
        dataKey: "dateAt",
        title: "Date",
        key: "dateAt",
      },
      { key: "status", title: "Status", dataKey: "status" },
      { key: "isFeature", title: "isFeature", dataKey: "isFeature" },
    ],
  },
  "media-presskit": {
    name: "Media Presskit",
    endpoint: "admin/presskit",
    fields: [
      {
        name: "title.tagline",
        label: "Section Heading",
        type: "text",
        placeholder: "Media Center",
        section: "Basic Information",
        colSpan: "w-[48%]",
        required: true,
      },
      {
        name: "title.main",
        label: "Main Heading",
        type: "text",
        placeholder: "RECOGNITION",
        section: "Basic Information",
        required: true,
        colSpan: "w-[48%]",
      },
      {
        name: "title.sub",
        label: "Sub Heading",
        type: "text",
        placeholder: "BEYOND THE",
        section: "Basic Information",
        required: true,
        colSpan: "w-[48%]",
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "Frame",
        section: "Basic Information",
        colSpan: "w-[48%]",

        required: true,
      },
      {
        name: "description.short",
        label: "Description",
        type: "textarea",
        placeholder: "",
        section: "Basic Information",
      },
      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        placeholder: "Enter Title",
        section: "media",
      },
      {
        name: "desktop",
        label: "Char Img",
        type: "image",
        placeholder: "Enter Title",
        section: "media",
      },
    ],
    listFields: [
      {
        name: "type",
        label: "Press Kit Type",
        type: "select",
        section: "Basic Information",
        options: [
          { label: "Light", value: "light" },
          { label: "Dark", value: "dark" },
          { label: "Plain", value: "plain" },
        ],
        defaultValue: "light",
        required: true,
        colSpan: "w-full",
      },
      {
        name: "listKit",
        label: "Press Kit Files",
        type: "repeater",
        addButtonText: "Add File",
        section: "Files",
        colSpan: "w-full",
        maxItems: 3,
        defaultValue: [
          {
            key: "JPEG",
          },
          {
            key: "PNG",
          },
          {
            key: "SVG",
          },
        ],
        repeaterFields: [
          {
            name: "key",
            label: "File Format / Key",
            type: "text",
            placeholder: "e.g. JPEG, PNG, SVG",
            required: true,
            colSpan: "w-[48%]",
          },
          {
            name: "file",
            label: "Upload File",
            type: "file",
            required: true,
            colSpan: "w-[48%]",
          },
        ],
      },
    ],
    listColumns: [
      { key: "type", title: "Kit Type", dataKey: "type" },
      { key: "status", title: "Status", dataKey: "status" },
      { key: "sequence", title: "Sequence", dataKey: "seq" },
    ],
  },
};

export const CHANNEL_PARTNERS: Record<string, SectionDefinition> = {
  "channel-partners-overview": {
    name: "Overview",
    endpoint: "admin/page-content-details-by-type",
    tableDataApi:
      "admin/page-content-details-by-type/type/channel_partners_vision",
    fields: [
      {
        name: "title.main",
        label: "Main Heading",
        type: "text",
        placeholder: "WHY",
        section: "Basic Information",
        required: true,
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "Partner",
        section: "Basic Information",
        colSpan: "w-[48%]",
        required: true,
      },
      {
        name: "title.sub",
        label: "Sub Heading",
        type: "text",
        placeholder: "WITH US",
        section: "Basic Information",
        required: true,
        colSpan: "w-[48%]",
      },
      {
        name: "description.short",
        label: "Description",
        type: "textarea",
        placeholder: "",
        section: "Basic Information",
        required: true,
      },
      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        placeholder: "Enter Title",
        section: "Media",
      },

      {
        name: "charImage",
        label: "Character Image",
        type: "image",
        section: "Media",
      },
    ],
    listFields: [
      {
        name: "type",
        label: "",
        type: "hidden",
        placeholder: "24 April, 2026",
        section: "Genral Info",
        defaultValue: "channel_partners_vision",
      },
      {
        name: "title.main",
        label: "Title",
        type: "text",
        placeholder: "Trust",
        section: "Genral Info",
      },
      {
        name: "description.main",
        label: "Description",
        type: "textarea",
        placeholder: "",
        section: "Genral Info",
      },

      {
        name: "alt",
        label: "Icon Alt",
        type: "text",
        section: "Media ",
      },
      {
        name: "icon",
        label: "News Image",
        type: "image",
        section: "Media ",
      },
    ],
    listColumns: [
      {
        dataKey: "title.main",
        title: "Title",
        key: "title",
      },

      { key: "seq", title: "seq", dataKey: "seq" },
      { key: "status", title: "Status", dataKey: "status" },
    ],
  },
  channel_partner_benefits: {
    name: "Benefits",
    fields: [
      {
        name: "title.main",
        label: "Main Heading",
        type: "text",
        placeholder: "Benefits",
        section: "Basic Information",
        required: true,
      },
      {
        name: "title.sub",
        label: "Sub Heading",
        type: "text",
        placeholder: "MORE THAN BENEFITS.",
        section: "Basic Information",
        required: true,
      },
      {
        name: "title.sub1",
        label: "Sub Heading",
        type: "text",
        placeholder: "A DISTINCT ADVANTAGE.",
        section: "Basic Information",
        required: true,
      },
      {
        name: "description.main",
        label: "Description",
        type: "textarea",
        placeholder:
          "A partnership with Raghava opens doors to more than business opportunities. It brings you closer to a vision shaped by distinction, strengthened by trust and driven by the possibilities of shared success.",
        section: "Basic Information",
      },
      {
        name: "list",
        label: "Benefits List",
        type: "repeater",
        addButtonText: "Add Benefit",
        section: "Benefits List",
        colSpan: "w-full",
        minItems: 1,
        maxItems: 5,
        isFlatArray: true,
        defaultValue: [
          "Distinctive Project Portfolio",
          "Strong Brand Recognition",
          "Opportunities For Sustained Growth",
          "Transparent Engagement",
          "Dedicated Partner Support",
        ],
        repeaterFields: [
          {
            name: "item",
            label: "Benefit Item",
            type: "text",
            placeholder: "Distinctive Project Portfolio",
            required: true,
            colSpan: "w-full",
          },
        ],
      },
      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        placeholder: "Enter Alt Text",
        section: "Media",
      },
      {
        name: "image",
        label: "Image",
        type: "image",
        section: "Media",
      },
    ],
  },
  "channel-partner-form": {
    name: "Form Content",
    fields: [
      {
        name: "title.tagLine",
        label: "Section Heading",
        type: "text",
        placeholder: "Register Now",
        section: "Basic Information",
        required: true,
      },
      {
        name: "title.main",
        label: "Main Heading",
        type: "text",
        placeholder: "BECOME A",
        section: "Basic Information",
        required: true,
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "Channel Partner",
        section: "Basic Information",
        colSpan: "w-[48%]",
        required: true,
      },
      {
        name: "title.sub",
        label: "Sub Heading",
        type: "text",
        placeholder: "TODAY!",
        section: "Basic Information",
        required: true,
        colSpan: "w-[48%]",
      },

      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        placeholder: "Enter Title",
        section: "Media",
      },

      {
        name: "charImage",
        label: "Character Image",
        type: "image",
        section: "Media",
      },
    ],
  },
};

export const FAQS_SECTIONS: Record<string, SectionDefinition> = {
  faqs_overview: {
    name: "FAQ Overview",
    endpoint: "admin/faq",
    tableDataApi: "admin/faq?type=faq",
    fields: [
      {
        name: "title.main",
        label: "Main Heading",
        type: "text",
        placeholder: "FAQ",
        section: "Basic Information",
        required: true,
      },

      {
        name: "description.main",
        label: "Description",
        type: "textarea",
        placeholder: "",
        section: "Basic Information",
      },
      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        placeholder: "Enter Title",
        section: "Media",
      },

      {
        name: "charImage",
        label: "Character Image",
        type: "image",
        section: "Media",
      },
    ],
    listFields: [
      {
        name: "type",
        label: "",
        type: "hidden",
        placeholder: "",
        section: "Details",
        defaultValue: "faq",
      },
      {
        name: "question",
        label: "question",
        type: "text",
        placeholder: "Enter question",
        section: "Details",
      },
      {
        name: "answer",
        label: "answer",
        type: "textarea",
        placeholder: "Enter answer",
        section: "Details",
      },
    ],
    listColumns: [
      { key: "question", title: "Question", dataKey: "question" },
      { key: "answer", title: "Answer", dataKey: "answer" },
      { key: "status", title: "Status", dataKey: "status" },
      { key: "sequence", title: "Sequence", dataKey: "seq" },
    ],
  },
  faqs_images: {
    name: "FAQ Images",
    layout: "full",
    fields: [
      {
        name: "title.main",
        label: "Faqs Images",
        type: "text",
        placeholder: "FAQ",
        section: "Basic Information",
        required: true,
      },
      {
        name: "title.alt",
        label: "Image Alt Text",
        type: "text",
        placeholder: "",
        colSpan: "w-[48%]",
      },
      {
        name: "image",
        label: "Upload Image",
        type: "image",
        colSpan: "w-[48%]",
      },
      {
        name: "title.alt1",
        label: "Image Alt Text",
        type: "text",
        placeholder: "",
        colSpan: "w-[48%]",
      },
      {
        name: "image1",
        label: "Upload Image",
        type: "image",
        colSpan: "w-[48%]",
      },
      {
        name: "title.alt2",
        label: "Image Alt Text",
        type: "text",
        placeholder: "",
        colSpan: "w-[48%]",
      },
      {
        name: "image2",
        label: "Upload Image",
        type: "image",
        colSpan: "w-[48%]",
      },
      {
        name: "title.alt3",
        label: "Image Alt Text",
        type: "text",
        placeholder: "",
        colSpan: "w-[48%]",
      },
      {
        name: "image3",
        label: "Upload Image",
        type: "image",
        colSpan: "w-[48%]",
      },

      // {
      //   name: "listKit",
      //   label: "Press Kit Files",
      //   type: "repeater",
      //   addButtonText: "Add File",
      //   section: "Basic Information",
      //   colSpan: "w-full",
      //   isFlatArray: true,
      //   repeaterFields: [
      //     {
      //       name: "alt",
      //       label: "Image Alt Text",
      //       type: "text",
      //       placeholder: "",
      //       required: true,
      //       colSpan: "w-[48%]",
      //     },
      //     {
      //       name: "image",
      //       label: "Upload Image",
      //       type: "image",
      //       required: true,
      //       colSpan: "w-[48%]",
      //     },
      //   ],
      // },
    ],
  },
};

export const BLOG_PAGE_SECTIONS: Record<string, SectionDefinition> = {
  blog_overview: {
    name: "Overview",
    layout: "full",
    endpoint: "/admin/blogs",
    fields: [
      {
        name: "title.main",
        label: "Main Heading",
        type: "text",
        placeholder: "Enter Heading",
        section: "Basic Information",
        required: true,
        colSpan: "w-[48%]",
      },
      {
        name: "title.sub",
        label: "Sub Heading",
        type: "text",
        placeholder: "Enter Sub Heading",
        section: "Basic Information",
        required: true,
        colSpan: "w-[48%]",
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "Enter Cursive Heading",
        section: "Basic Information",
        required: true,
        colSpan: "w-[48%]",
      },
      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        placeholder: "Enter Title",
        section: "Basic Information",
        colSpan: "w-[48%]",
      },
      {
        name: "desktop",
        label: "Char Img",
        type: "image",
        placeholder: "Enter Title",
        section: "Basic Information",
        colSpan: "w-[48%]",
        required: true,
      },
    ],
  },
};

export const MANAGE_BLOGS: AdminSectionConfig = {
  title: "Blogs",
  noun: "manage-blogs",
  endpoint: "/admin/blogs",
  icon: HiOutlineNewspaper,

  fields: [
    {
      name: "title",
      label: "Title",
      type: "text",
      placeholder: "Enter Title",
      required: true,
      section: "Main Information",
      colSpan: "w-[68%]",
    },
    {
      name: "dateAt",
      label: "Date",
      type: "date",
      section: "Main Information",
      colSpan: "w-[28%]",
      required: true,
    },
    {
      name: "slug",
      label: "Page Slug",
      type: "text",
      placeholder:
        "Enter page slug/url e.g what-should-buyers-look-for-in-a-luxury-apartment",
      required: true,
      section: "Main Information",
    },

    {
      name: "description.subHeading",
      label: "Sub Heading",
      type: "text",
      placeholder:
        "Enter blog sub heading e.g. Key considerations before choosing your luxury home",

      section: "Main Information",
      colSpan: "w-full",
    },
    {
      name: "description.short",
      label: "Blog Card Short Description",
      type: "textarea",
      placeholder: "Enter Short Description",
      section: "Main Information",
      colSpan: "w-full",
    },
    {
      name: "description.mainDetails",
      label: "Blog Content",
      type: "textEditor",
      placeholder: "Write your blog content here...",
      section: "Main Information",
      colSpan: "w-full",
    },

    {
      name: "alt",
      label: "Alt Text",
      type: "text",
      placeholder: "Enter Alt Text",
      section: "SEO Settings",
      colSpan: "w-full",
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

    // Files ========== //
    {
      name: "desktopImage",
      label: "Hero Image",
      type: "image",
      section: "Media",
      required: true,
    },
    {
      name: "mobileImage",
      label: "Hero Mobile",
      type: "image",
      section: "Media",
    },

    {
      name: "bgImage",
      label: "Background Image",
      type: "image",
      section: "Media",
    },
    {
      name: "blogImage",
      label: "Blog Image",
      type: "image",
      section: "Media",
    },
  ],
  listColumns: [
    { key: "title.main", title: "Title", dataKey: "title" },
    { key: "date", title: "Date", dataKey: "dateAt" },
    { key: "Image", title: "Image", dataKey: "desktopImage" },
    { key: "status", title: "Status", dataKey: "status" },
    // { key: "seq", title: "Sequence", dataKey: "seq" },
    // {
    //   key: "blogDetails",
    //   title: "Add Blog Details",
    //   dataKey: "blogDetails",
    //   isAction: true,
    //   showIcon: false,
    //   linkTemplate: "/admin/blog-detail?pageId={id}",
    // },
  ],

  displaySearch: true,
};

export const CONTACT_US_SECTIONS: Record<string, SectionDefinition> = {
  "contact-overview": {
    name: "Overview",
    fields: [
      {
        name: "title.main",
        label: "Heading",
        type: "text",
        placeholder: "your next",
        section: "Basic Information",
        required: true,
      },
      {
        name: "title.sub",
        label: "Sub Heading",
        type: "text",
        placeholder: "chapter",
        section: "Basic Information",
        required: true,
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "Begins",
        section: "Basic Information",
        required: true,
      },
      {
        name: "description.main",
        label: "Description",
        type: "textarea",
        placeholder: "Enter Description",
        section: "Basic Information",
      },
    ],
  },
  "contact-locations": {
    name: "Contact Locations",
    fields: [
      {
        name: "title.main",
        label: "Main Heading",
        placeholder: "Let's",
        type: "text",
        required: true,
        colSpan: "w-[48%]",
      },
      {
        name: "title.cursive",
        label: "Main Heading",
        placeholder: "Connect",
        type: "text",
        colSpan: "w-[48%]",
        required: true,
      },
      {
        name: "list",
        label: "Contact Details",
        type: "repeater",
        addButtonText: "Add File",
        section: "General",
        colSpan: "w-full",
        maxItems: 3,
        defaultValue: [
          {
            key: "Call Us",
          },
          {
            key: "Mail Us",
          },
          {
            key: "Corporate Office",
          },
        ],
        repeaterFields: [
          {
            name: "key",
            label: "Heading",
            type: "text",
            placeholder: "Call, Mail, Office",
            required: true,
            colSpan: "w-[48%]",
          },
          {
            name: "value",
            label: "Value",
            type: "text",
            placeholder: "+91 22 4260 2400, info@ashwinshethgroup.com",
            required: true,
            colSpan: "w-[48%]",
          },
          {
            name: "desc",
            label: "Description",
            type: "text",
            placeholder:
              "Email us for inquiries, information, or to schedule a visit.",
            required: true,
            colSpan: "w-full",
          },
        ],
      },
    ],
  },
  "contact-location-map": {
    name: "Contact Locations",
    layout: "full",

    fields: [
      {
        name: "title.main",
        label: "Main Heading",
        placeholder: "View",
        type: "text",
        required: true,
        colSpan: "w-[48%]",
      },
      {
        name: "title.cursive",
        label: "Main Heading",
        placeholder: "Location",
        type: "text",
        colSpan: "w-[48%]",
        required: true,
      },
      {
        name: "title.sub",
        label: "Sub Heading",
        placeholder: "Map",
        type: "text",
        required: true,
        colSpan: "w-[48%]",
      },
      {
        name: "title.googleMapSlug",
        label: "Google Map/Iframe",
        placeholder: "Google Map or Iframe",
        type: "text",
        required: true,
        colSpan: "w-[48%]",
      },
      {
        name: "desktop",
        label: "Desktop Image",
        placeholder: "",
        type: "image",
        section: "Media",
      },
      {
        name: "mobile",
        label: "mobile Image",
        placeholder: "",
        type: "image",
        section: "Media",
      },
      {
        name: "logo",
        label: "logo Image",
        placeholder: "",
        type: "image",
        section: "Media",
      },
      {
        name: "mapIcon",
        label: "mapIcon",
        placeholder: "",
        type: "image",
        section: "Media",
      },
    ],
  },
};

export const NRI_CORNER_SECTIONS: Record<string, SectionDefinition> = {
  "nri-corner-overview": {
    name: "Overview",
    endpoint: "admin/page-content-details-by-type",
    tableDataApi: "admin/page-content-details-by-type/type/nri_corner_overview",
    fields: [
      {
        name: "title.main",
        label: "Heading",
        type: "text",
        placeholder: "Reason to Invest in",
        section: "Basic Information",
        required: true,
      },

      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "Hyderabad",
        section: "Basic Information",
        required: true,
      },
      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        placeholder: "Enter Title",
        section: "Media",
      },

      {
        name: "charImage",
        label: "Character Image",
        type: "image",
        section: "Media",
      },
    ],
    listFields: [
      {
        name: "type",
        label: "",
        type: "hidden",
        placeholder: "",
        section: "Basic Information",
        defaultValue: "nri_corner_overview",
      },
      {
        name: "title.main",
        label: "Heading",
        type: "text",
        placeholder: "Enter text...",
        section: "Basic Information",
        required: true,
      },
    ],
    listColumns: [
      {
        dataKey: "title.main",
        title: "Title",
        key: "title",
      },

      { key: "seq", title: "seq", dataKey: "seq" },
      { key: "status", title: "Status", dataKey: "status" },
    ],
  },
  "nri-why-raghava": {
    name: "Why Raghava",
    endpoint: "admin/page-content-details-by-type",
    tableDataApi: "admin/page-content-details-by-type/type/nri_why_raghava",
    fields: [
      {
        name: "title.main",
        label: "Heading",
        type: "text",
        placeholder: "Why",
        section: "Basic Information",
        required: true,
        colSpan: "w-[48%]",
      },

      {
        name: "title.sub",
        label: "Raghava Heading",
        type: "text",
        placeholder: "Raghava",
        section: "Basic Information",
        colSpan: "w-[48%]",
      },
      {
        name: "description.main",
        label: "Raghava Short Description",
        type: "textarea",
        placeholder: "We offer you every reason to choose us with confidence",
        section: "Basic Information",
      },
      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        placeholder: "Enter Title",
        section: "Media",
      },

      {
        name: "bgImage",
        label: "Background Image",
        type: "image",
        section: "Media",
      },
      {
        name: "frontImage",
        label: "Front Image",
        type: "image",
        section: "Media",
      },
    ],
    listFields: [
      {
        name: "type",
        label: "",
        type: "hidden",
        placeholder: "",
        section: "Basic Information",
        defaultValue: "nri_why_raghava",
      },
      {
        name: "title.main",
        label: "Heading",
        type: "text",
        placeholder: "Enter text...",
        section: "Basic Information",
        required: true,
      },
    ],
    listColumns: [
      {
        dataKey: "title.main",
        title: "Title",
        key: "title",
      },

      { key: "seq", title: "seq", dataKey: "seq" },
      { key: "status", title: "Status", dataKey: "status" },
    ],
  },
  "nri-faqs": {
    name: "Why Raghava",
    endpoint: "admin/faq",
    tableDataApi: "admin/faq?type=nri",
    fields: [
      {
        name: "title.main",
        label: "Main Heading",
        type: "text",
        placeholder: "Trusted Guidance",
        section: "Basic Information",
        required: true,
      },
      {
        name: "title.sub",
        label: "Sub Heading",
        type: "text",
        placeholder: "for Every",
        section: "Basic Information",
        required: true,
        colSpan: "w-[48%]",
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "Queries",
        section: "Basic Information",
        colSpan: "w-[48%]",
        required: true,
      },
      {
        name: "description.short",
        label: "Description",
        type: "textarea",
        placeholder:
          "A dedicated team to help NRI buyers navigate property selection, doc...",
        section: "Basic Information",
        required: true,
      },
      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        placeholder: "Enter Title",
        section: "Media",
      },

      {
        name: "charImage",
        label: "Character Image",
        type: "image",
        section: "Media",
      },
    ],
    listFields: [
      {
        name: "type",
        label: "",
        type: "hidden",
        placeholder: "",
        section: "Details",
        defaultValue: "nri",
      },
      {
        name: "question",
        label: "question",
        type: "text",
        placeholder: "Enter question",
        section: "Details",
      },
      {
        name: "answer",
        label: "answer",
        type: "textarea",
        placeholder: "Enter answer",
        section: "Details",
      },
    ],
    listColumns: [
      { key: "question", title: "Question", dataKey: "question" },
      { key: "answer", title: "Answer", dataKey: "answer" },
      { key: "status", title: "Status", dataKey: "status" },
      { key: "sequence", title: "Sequence", dataKey: "seq" },
    ],
  },
};

export const EMI_CALCULATOR_SECTIONS: Record<string, SectionDefinition> = {
  "emi-calculator-overview": {
    name: "Overview",

    fields: [
      {
        name: "title.main",
        label: "Heading",
        type: "text",
        placeholder: "Plan the Numbers",
        section: "Basic Information",
        required: true,
        colSpan: "w-[48%]",
      },

      {
        name: "title.sub",
        label: "Raghava Heading",
        type: "text",
        placeholder: "Own The",
        section: "Basic Information",
        colSpan: "w-[48%]",
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "Dreams",
        section: "Basic Information",
        colSpan: "w-[48%]",
      },

      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        placeholder: "Enter Title",
        section: "Basic Information",
        colSpan: "w-[48%]",
      },

      {
        name: "charImage",
        label: "Charater Image",
        type: "image",
        section: "Media",
      },
    ],
  },
};

export const HOME_LOAN_SECTIONS: Record<string, SectionDefinition> = {
  "home-loan-overview": {
    name: "Overview",
    fields: [
      {
        name: "title.main",
        label: "Heading",
        type: "text",
        placeholder: "Trusted Banking Partners",
        section: "Basic Information",
        required: true,
        colSpan: "w-[32%]",
      },

      {
        name: "title.sub",
        label: "Raghava Heading",
        type: "text",
        placeholder: "For Your Home",
        section: "Basic Information",
        colSpan: "w-[32%]",
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "Journey",
        section: "Basic Information",
        colSpan: "w-[32%]",
      },
      {
        name: "description.main",
        label: "Description",
        type: "textarea",
        placeholder: "Explore home financing options through our tru...",
        section: "Basic Information",
      },
    ],
  },
  "home-loan-logos": {
    name: "Logos",
    fields: [
      {
        name: "title.main",
        label: "Heading",
        type: "text",
        placeholder: "Plan the Numbers",
        section: "Basic Information",
        required: true,
        colSpan: "w-[48%]",
      },

      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        placeholder: "Enter Title",
        section: "Basic Information",
        colSpan: "w-[48%]",
      },

      {
        name: "charImage",
        label: "Charater Image",
        type: "image",
        section: "Media",
      },
    ],
  },
  "why-home-loan": {
    name: "Home Loan",
    endpoint: "admin/page-content-details-by-type",
    tableDataApi: "admin/page-content-details-by-type/type/why_home_loan",
    fields: [
      {
        name: "title.main",
        label: "Main Heading",
        type: "text",
        placeholder: "Why Choose a",
        section: "Basic Information",
        required: true,
      },
      {
        name: "title.sub",
        label: "Sub Heading",
        type: "text",
        placeholder: "Home Loan",
        section: "Basic Information",
        required: true,
        colSpan: "w-[48%]",
      },
      {
        name: "title.cursive",
        label: "Cursive Heading",
        type: "text",
        placeholder: "With Us",
        section: "Basic Information",
        colSpan: "w-[48%]",
        required: true,
      },
      {
        name: "description.short",
        label: "Description",
        type: "textarea",
        placeholder:
          "Raghava offers comprehensive home loan support designed to make your property ownership journey seamless an...",
        section: "Basic Information",
        required: true,
      },
      {
        name: "alt",
        label: "Alt Text",
        type: "text",
        placeholder: "Enter Title",
        section: "Media",
      },

      {
        name: "charImage",
        label: "Character Image",
        type: "image",
        section: "Media",
      },
    ],
    listFields: [
      {
        name: "type",
        label: "",
        type: "hidden",
        placeholder: "",
        section: "Basic Information",
        defaultValue: "why_home_loan",
      },
      {
        name: "title.main",
        label: "Heading",
        type: "text",
        placeholder: "Enter text...",
        section: "Basic Information",
        required: true,
      },
    ],
    listColumns: [
      {
        dataKey: "title.main",
        title: "Title",
        key: "title",
      },

      { key: "seq", title: "seq", dataKey: "seq" },
      { key: "status", title: "Status", dataKey: "status" },
    ],
  },
};

export const DISCLAIMER_SECTIONS: Record<string, SectionDefinition> = {
  disclaimer_data: {
    name: "Disclaimer data",
    layout: "full",
    fields: [
      {
        name: "title.main",
        label: "Main Title",
        type: "text",
        placeholder: "Enter Title",
        section: "Basic Information",
        required: true,
      },
      {
        name: "description.main",
        label: "Description",
        type: "textEditor",
        placeholder: "Enter Description",
        section: "Basic Information",
      },
    ],
  },
};

export const PRIVACY_POLICY_SECTIONS: Record<string, SectionDefinition> = {
  privacy_policy_data: {
    name: "Privacy Policy data",
    layout: "full",
    fields: [
      {
        name: "title.main",
        label: "Main Title",
        type: "text",
        placeholder: "Enter Title",
        section: "Basic Information",
        required: true,
      },
      {
        name: "description.main",
        label: "Description",
        type: "textEditor",
        placeholder: "Enter Description",
        section: "Basic Information",
      },
    ],
  },
};

export const TERMS_AND_CONDITIONS_SECTIONS: Record<string, SectionDefinition> =
  {
    terms_and_conditions_data: {
      name: "Terms and Conditions data",
      layout: "full",
      fields: [
        {
          name: "title.main",
          label: "Main Title",
          type: "text",
          placeholder: "Enter Title",
          section: "Basic Information",
          required: true,
        },
        {
          name: "description.main",
          label: "Description",
          type: "textEditor",
          placeholder: "Enter Description",
          section: "Basic Information",
        },
      ],
    },
  };
