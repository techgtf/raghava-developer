import { CommonHeroProps } from "@/website/components/common/CommonHero";
import { AboutData } from "@/website/components/about/About";
import { InstinctData } from "@/website/components/about/Instinct";
import { VisionMissionData } from "@/website/components/about/VisionMission";
import { ManifestoData } from "@/website/components/about/Manifesto";
import { JourneyData, JourneyItem } from "@/website/components/about/Journey";
import { ProjectsData, ProjectItem } from "@/website/components/about/Projects";
import {
  AboutPageData,
  PageContentDetailItem,
  TimelineItemApi,
} from "@/website/types/about";

export function mapHeroData(pageData?: AboutPageData): CommonHeroProps["data"] {
  const desktopImg =
    pageData?.files?.deskopImage || pageData?.files?.desktop_file || "";
  const mobileImg =
    pageData?.files?.mobileImage || pageData?.files?.mobile_file || desktopImg;

  return {
    heading: {
      tagLine: pageData?.title?.tagLine || pageData?.title?.tagline || "",
      main: pageData?.title?.main || "",
      sub: pageData?.title?.sub || "",
    },
    shortDescription: pageData?.description?.main || "",
    files: {
      deskopImage: desktopImg,
      mobileImage: mobileImg,
    },
    alt: pageData?.alt || "",
    watermark: pageData?.watermark || "",
  };
}

export function mapAboutData(
  pageData?: AboutPageData,
  overviewDetails: PageContentDetailItem[] = [],
): AboutData {
  const overview = pageData?.sections?.about_overview;

  const topItem = overviewDetails[0];
  const bottomItem = overviewDetails[1];

  return {
    tagline: overview?.title?.tagLine || "",
    established: overview?.title?.establish || "",
    heading: {
      line1: overview?.title?.main || "",
      line2: overview?.title?.sub || "",
      cursive: overview?.title?.cursive || "",
    },
    topRight: {
      image: topItem?.files?.image || topItem?.files?.desktop || "",
      alt: topItem?.alt || "",
      description: topItem?.title?.main || "",
      watermark: topItem?.watermark || "Artistic Impression"
    },
    bottomLeft: {
      image: bottomItem?.files?.image || bottomItem?.files?.desktop || "",
      alt: bottomItem?.alt || "",
      description: bottomItem?.title?.main || "",
      watermark: bottomItem?.watermark || "Stock Image"
    },
  };
}

export function mapInstinctData(pageData?: AboutPageData): InstinctData {
  const instinc = pageData?.sections?.about_instinc;

  return {
    heading: {
      line1: instinc?.title?.main || "",
      line2: instinc?.title?.sub || "",
      cursive: instinc?.title?.cursive || "",
    },
    description: instinc?.description?.main || "",
    backgroundImage: instinc?.files?.desktopImage || "",
    backgroundImageMb: instinc?.files?.mobileImage || "",
    alt: instinc?.alt || "",
  };
}

export function mapVisionMissionData(
  pageData?: AboutPageData,
): VisionMissionData {
  const vm = pageData?.sections?.vision_mission;
  const list = vm?.list || [];

  return {
    tagline: typeof vm?.title === "string" ? vm.title : "",
    horseImage: {
      src: vm?.files?.charImage || "",
      alt: vm?.alt || "",
    },
    vision: {
      title: list[0]?.title || "",
      description: list[0]?.description || "",
    },
    mission: {
      title: list[1]?.title || "",
      description: list[1]?.description || "",
    },
  };
}

export function mapManifestoData(pageData?: AboutPageData): ManifestoData {
  const manifesto = pageData?.sections?.about_manifesto;

  return {
    heading: {
      line1: manifesto?.title?.main || "",
      line2: manifesto?.title?.sub || "",
      cursive: manifesto?.title?.cursive || "",
    },
    description:
      manifesto?.description?.desc || manifesto?.description?.main || "",
    cta: {
      label: "READ OUR MANIFESTO",
      href: "/manifesto",
    },
    image: {
      src: manifesto?.files?.charImage || "",
      alt: manifesto?.alt || "",
    },
  };
}

export function mapJourneyData(
  pageData?: AboutPageData,
  timelineList: TimelineItemApi[] = [],
): JourneyData {
  const timelineSection = pageData?.sections?.about_timeline;

  // Sort chronologically ascending (oldest first)
  const sorted = [...timelineList].sort(
    (a, b) => new Date(a.year).getTime() - new Date(b.year).getTime(),
  );

  const items: JourneyItem[] = sorted.map((item, index, arr) => {
    const d = new Date(item.year);
    const isValid = !isNaN(d.getTime());
    const yearStr = isValid ? d.getUTCFullYear().toString() : item.year || "";
    const dateFormatted = isValid
      ? d
          .toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          })
          .toUpperCase()
      : item.year || "";

    const prevYearStr =
      index > 0 && !isNaN(new Date(arr[index - 1].year).getTime())
        ? new Date(arr[index - 1].year).getUTCFullYear().toString()
        : null;

    const isSameYear = prevYearStr === yearStr;
    const yearSuffix = isSameYear ? "" : yearStr.slice(-2);

    return {
      id: item.id,
      year: yearStr,
      yearSuffix,
      date: dateFormatted,
      title: item.title || "",
      description: item.description || "",
      ...(item.files?.desktopImage
        ? {
            image: {
              src: item.files.desktopImage,
              alt: item.alt || item.title || "",
            },
          }
        : {}),
    };
  });

  const yearPrefix = items[0]?.year ? items[0].year.slice(0, 2) : "";

  return {
    heading: {
      line1: timelineSection?.title?.main || "",
      line2: timelineSection?.title?.sub || "",
      cursive: timelineSection?.title?.cursive || "",
    },
    horseImage: {
      src: timelineSection?.files?.charImage || "",
      alt: timelineSection?.alt || "",
    },
    yearPrefix,
    items,
  };
}

export function mapProjectsData(
  pageData?: AboutPageData,
  projectsList: PageContentDetailItem[] = [],
): ProjectsData {
  const projectsSection = pageData?.sections?.about_projects;

  const projects: ProjectItem[] = projectsList.map((item) => ({
    id: item.id,
    title: item.title?.tagLine || item.title?.main || "",
    quote: item.title?.desc || item.description || "",
    image: {
      src: item.files?.desktop || item.files?.image || "",
      alt: item.alt || item.title?.tagLine || item.title?.main || "",
    },
  }));

  return {
    heading: {
      line1: projectsSection?.title?.main || "",
      cursive: projectsSection?.title?.cursive || "",
      line2: projectsSection?.title?.sub || "",
    },
    projects,
  };
}

export function mapAboutPageData(data: {
  pageData?: AboutPageData;
  overviewDetails?: PageContentDetailItem[];
  projectsList?: PageContentDetailItem[];
  timelineList?: TimelineItemApi[];
}) {
  const {
    pageData,
    overviewDetails = [],
    projectsList = [],
    timelineList = [],
  } = data;

  return {
    heroData: mapHeroData(pageData),
    aboutData: mapAboutData(pageData, overviewDetails),
    instinctData: mapInstinctData(pageData),
    visionMissionData: mapVisionMissionData(pageData),
    manifestoData: mapManifestoData(pageData),
    journeyData: mapJourneyData(pageData, timelineList),
    projectsData: mapProjectsData(pageData, projectsList),
  };
}
