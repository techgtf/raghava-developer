import { apiGet } from "@/website/utils/apiGet";
import {
  AboutPageResponse,
  PageContentDetailsResponse,
  TimelineResponse,
} from "@/website/types/about";


export async function getAboutPage(): Promise<AboutPageResponse | null> {
  try {
    return await apiGet<AboutPageResponse>("website/page/about");
  } catch (error) {
    console.error("Error fetching about page:", error);
    return null;
  }
}


export async function getAboutOverviewDetails(): Promise<PageContentDetailsResponse | null> {
  try {
    return await apiGet<PageContentDetailsResponse>(
      "website/page-content-details/about_overview_details",
    );
  } catch (error) {
    console.error("Error fetching about overview details:", error);
    return null;
  }
}


export async function getAboutProjects(): Promise<PageContentDetailsResponse | null> {
  try {
    return await apiGet<PageContentDetailsResponse>(
      "website/page-content-details/about_projects",
    );
  } catch (error) {
    console.error("Error fetching about projects:", error);
    return null;
  }
}


export async function getAboutTimeline(): Promise<TimelineResponse | null> {
  try {
    return await apiGet<TimelineResponse>("website/timeline");
  } catch (error) {
    console.error("Error fetching about timeline:", error);
    return null;
  }
}


export async function getAboutAllData() {
  const [pageRes, overviewDetailsRes, projectsRes, timelineRes] =
    await Promise.all([
      getAboutPage(),
      getAboutOverviewDetails(),
      getAboutProjects(),
      getAboutTimeline(),
    ]);

  return {
    pageData: pageRes?.data,
    overviewDetails: overviewDetailsRes?.data || [],
    projectsList: projectsRes?.data || [],
    timelineList: timelineRes?.data || [],
  };
}
