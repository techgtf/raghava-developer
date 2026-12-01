"use client";

import React, { useState, useMemo } from "react";
import ProjectHeader, { ProjectHeaderProps } from "./ProjectHeader";
import ProjectFilters, { FilterState } from "./ProjectFilters";
import ProjectCard from "./ProjectCard";
import { Project } from "@/website/types/project";
import { PROJECTS_DATA } from "@/website/data/projectsData";
import SectionBgVdo from "../common/SectionBgVdo";

export interface ProjectsContainerProps {
  projectHeader?: ProjectHeaderProps;
  projects?: Project[];
  showHeader?: boolean;
}

export default function ProjectsContainer({
  projectHeader,
  projects = PROJECTS_DATA,
  showHeader = true,
}: ProjectsContainerProps) {
  const [filters, setFilters] = useState<FilterState>({
    residential: "All",
    location: "All Locations",
    typology: "All Typologies",
    status: "All Status",
  });

  // Extract unique filter options from actual project data
  const locationsList = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.location) set.add(p.location);
    });
    return ["All Locations", ...Array.from(set)];
  }, [projects]);

  const typologiesList = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.otherDetails?.bhk) {
        // e.g. "4 & 6 BHK" -> add "4 BHK", "6 BHK"
        const parts = p.otherDetails.bhk.split("&").map((s) => s.trim());
        parts.forEach((part) => {
          if (part.includes("BHK"))
            set.add(part.endsWith("BHK") ? part : `${part} BHK`);
        });
      }
      p.projectSubTypology?.forEach((sub) => {
        if (sub.subTypology?.name) set.add(sub.subTypology.name);
      });
    });
    return ["All Typologies", ...Array.from(set).sort()];
  }, [projects]);

  // Apply filters to projects
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      // Residential / Platter filter
      if (
        filters.residential !== "All Residential" &&
        filters.residential.toLowerCase() !== "all"
      ) {
        const matchesTypology =
          project.typology?.name?.toLowerCase() ===
          filters.residential.toLowerCase();
        if (!matchesTypology) return false;
      }

      // Location filter
      if (
        filters.location !== "All Locations" &&
        filters.location.toLowerCase() !== "all"
      ) {
        const matchesLocation =
          project.location.toLowerCase().trim() ===
          filters.location.toLowerCase().trim();
        if (!matchesLocation) return false;
      }

      // Typology (BHK) filter
      if (
        filters.typology !== "All Typologies" &&
        filters.typology.toLowerCase() !== "all"
      ) {
        const target = filters.typology.toLowerCase();
        const bhkMatch = project.otherDetails?.bhk
          ?.toLowerCase()
          .includes(target.replace("bhk", "").trim());
        const subTypologyMatch = project.projectSubTypology?.some((sub) =>
          sub.subTypology.name.toLowerCase().includes(target),
        );
        if (!bhkMatch && !subTypologyMatch) return false;
      }

      // Status filter
      if (
        filters.status !== "All Status" &&
        filters.status.toLowerCase() !== "all"
      ) {
        const matchesStatus =
          project.projectStatus?.name?.toLowerCase() ===
          filters.status.toLowerCase();
        if (!matchesStatus) return false;
      }

      return true;
    });
  }, [projects, filters]);

  const handleResetFilters = () => {
    setFilters({
      residential: "All Residential",
      location: "All Locations",
      typology: "All Typologies",
      status: "All Status",
    });
  };

  return (
    <section className="w-full bg-[#F5F0E7]">
      {/* Top Header section */}
      <div
        className={`relative ${showHeader && "pt-10 sm:pt-20 lg:pt-32 pb-0 lg:pb-15"} overflow-hidden`}
      >
        {/* Leaf video beside the heading */}
        <div className="absolute top-[10%] right-[-15%] opacity-16 pointer-events-none hidden md:block">
          <SectionBgVdo videoClassName="rotate-220" />
        </div>
        {showHeader && projectHeader && (
          <div className="relative z-10">
            <ProjectHeader {...projectHeader} />
          </div>
        )}
      </div>

      {/* Filter bar */}
      <ProjectFilters
        locations={locationsList}
        typologies={typologiesList}
        currentFilters={filters}
        onFilterChange={setFilters}
      />

      {/* Alternating Project Cards Listing */}
      <div className="w-full mt-4 sm:mt-8 relative">
        {filteredProjects.length > 0 ? (
          filteredProjects.map((project, index) => (
            <ProjectCard
              key={project.id || `${project.slug}-${index}`}
              project={project}
              index={index}
            />
          ))
        ) : (
          <div className="py-24 text-center px-4">
            <h4 className="font-ramillas text-2xl text-primary uppercase">
              No Projects Found
            </h4>
            <p className="font-jost text-sm text-[#6E726C] mt-2">
              No projects match the selected criteria.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 bg-[#153f36] text-white px-6 py-2.5 text-xs font-jost uppercase tracking-wider hover:bg-[#1f564a] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
