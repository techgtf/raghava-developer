import { redirect } from "next/navigation";

export default function PlatterPage() {
  redirect("/projects");
}

// import CommonHero, {
//   CommonHeroProps,
// } from "@/website/components/common/CommonHero";
// import CommonContact from "@/website/components/common/footer/CommonContact";
// import { ProjectHeaderProps } from "@/website/components/projects/ProjectHeader";
// import ProjectsContainer from "@/website/components/projects/ProjectsContainer";
// import { PROJECTS_DATA } from "@/website/data/projectsData";
// import { getPageMetadata } from "@/website/utils/getPageMetadata";
// import React from "react";

// export async function generateMetadata({
//   params,
// }: {
//   params: Promise<{ platter: string }>;
// }) {
//   const { platter } = await params;
//   return getPageMetadata({
//     endpoint: `website/page/${platter}`,
//     path: "projects",
//     fallback: {
//       title: "Projects",
//       description:
//         "Explore Raghava's residential projects across Raidurgam, Tellapur, Kollur, Kondapur and Financial District, featuring distinctive homes and refined living.",
//     },
//   });
// }

// export default function page() {
//   const heroData: CommonHeroProps["data"] = {
//     heading: {
//       tagLine: "THE RAGHAVA PORTFOLIO",
//       main: "EVERY PROJECT",
//       sub: "HAS A POINT OF VIEW",
//     },
//     shortDescription:
//       "Different expressions of design, brought together by one unmistakable philosophy.",
//     files: {
//       deskopImage: "/projects/hero.mp4",
//       mobileImage: "/projects/hero.mp4",
//       poster: "/projects/hero.webp",
//     },
//     alt: "hero image",
//   };
//   const projectsHeaderData: ProjectHeaderProps = {
//     heading: {
//       main: "A Portfolio Built",
//       sub: "Living Experiences",
//       cursive: "for Better",
//     },
//     description:
//       "Thoughtfully crafted developments blending quality, comfort, and contemporary living to create better spaces and stronger communities.",
//     files: {
//       desktop: "/projects/bird.png",
//     },
//   };
//   return (
//     <div className="bg-[#F5F0E7]">
//       <CommonHero data={heroData} />
//       <ProjectsContainer
//         projectHeader={projectsHeaderData}
//         projects={PROJECTS_DATA}
//         showHeader={false}
//       />

//       <CommonContact />
//     </div>
//   );
// }
