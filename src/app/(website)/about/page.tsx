import AboutInstinctWrapper from "@/website/components/about/AboutInstinctWrapper";
import CommonHero from "@/website/components/common/CommonHero";
import VisionMission from "@/website/components/about/VisionMission";
import Manifesto from "@/website/components/about/Manifesto";
import Journey from "@/website/components/about/Journey";
import CommonContact from "@/website/components/common/footer/CommonContact";
import Projects from "@/website/components/about/Projects";
import { getAboutPage, getAboutAllData } from "@/website/services/aboutService";
import { mapAboutPageData } from "@/website/mappers/aboutMapper";
import { getPageMetadata } from "@/website/utils/getPageMetadata";

export async function generateMetadata() {
  return getPageMetadata({
    endpoint: "website/page/about",
    path: "about",
    fallback: {
      title: "About",
      description:
        "Discover Raghava's vision, mission and commitment to engineering excellence, distinctive developments and meaningful living experiences in Hyderabad.",
    },
  });
}

export default async function AboutPage() {
  const allData = await getAboutAllData();
  const {
    heroData,
    aboutData,
    instinctData,
    visionMissionData,
    manifestoData,
    journeyData,
    projectsData,
  } = mapAboutPageData(allData);

  return (
    <main className="min-h-screen">
      <CommonHero data={heroData} />
      <AboutInstinctWrapper aboutData={aboutData} instinctData={instinctData} />
      <VisionMission data={visionMissionData} />
      <Manifesto data={manifestoData} />
      <Journey data={journeyData} />
      <Projects data={projectsData} />
      <CommonContact bgImage="/common/contact-bg.webp" />
    </main>
  );
}
