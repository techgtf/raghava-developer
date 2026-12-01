"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { gsap, registerGSAP } from "@/website/utils/gsap";

export interface FilterState {
  residential: string;
  location: string;
  typology: string;
  status: string;
}

export interface ProjectFiltersProps {
  residential?: string[];
  locations?: string[];
  typologies?: string[];
  statuses?: string[];
  currentFilters?: FilterState;
  onFilterChange?: (filters: FilterState) => void;
}

export default function ProjectFilters({
  residential = ["All", "Residential", "Commercial"],
  locations = ["All Locations", "Raidurgam", "Tellapur", "Kollur"],
  typologies = ["All Typologies", "3 BHK", "4 BHK", "Villas"],
  statuses = ["All Status", "Ongoing", "Completed"],
  currentFilters,
  onFilterChange,
}: ProjectFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  const routeResidential = (() => {
    if (pathname) {
      const segment = pathname.split("/").filter(Boolean)[0]?.toLowerCase();
      if (segment === "residential") return "Residential";
      if (segment === "commercial") return "Commercial";
      if (segment === "projects") return "All Residential";
    }
    return currentFilters?.residential || "All Residential";
  })();

  const [selectedResidential, setSelectedResidential] = useState(
    currentFilters?.residential || routeResidential || "All Residential",
  );
  const [selectedLocation, setSelectedLocation] = useState(
    currentFilters?.location || "All Locations",
  );
  const [selectedTypology, setSelectedTypology] = useState(
    currentFilters?.typology || "All Typologies",
  );
  const [selectedStatus, setSelectedStatus] = useState(
    currentFilters?.status || "All Status",
  );

  useEffect(() => {
    if (currentFilters?.residential) {
      setSelectedResidential(currentFilters.residential);
    }
  }, [currentFilters?.residential]);

  const handleShowResults = () => {
    setOpenDropdownId(null);
    onFilterChange?.({
      residential: selectedResidential,
      location: selectedLocation,
      typology: selectedTypology,
      status: selectedStatus,
    });
  };

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpenDropdownId(null);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenDropdownId(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    registerGSAP();

    const ctx = gsap.context(() => {
      const container = containerRef.current;
      if (!container) return;

      const items = container.querySelectorAll<HTMLElement>(".filter-bar-item");
      if (!items || items.length === 0) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top 85%",
          once: true,
        },
      });

      tl.fromTo(
        items,
        {
          opacity: 0,
          y: 28,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "all",
        },
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleToggle = (id: string) => {
    setOpenDropdownId((prev) => (prev === id ? null : id));
  };

  return (
    <div
      ref={containerRef}
      className="w-full max-w-250 mx-auto px-4 pt-8 pb-10 sm:py-22 relative z-20"
    >
      <div className="flex flex-wrap lg:flex-nowrap items-center justify-center gap-3 sm:gap-4 relative">
        {/* Residential Dropdown */}
        <div
          className={`filter-bar-item flex-1 min-w-[140px] sm:min-w-[160px] max-w-[220px] relative ${
            openDropdownId === "residential" ? "z-50" : "z-10"
          }`}
        >
          <ProjectDropdown
            id="residential"
            title="RESIDENTIAL"
            value={selectedResidential}
            options={residential}
            isOpen={openDropdownId === "residential"}
            onToggle={() => handleToggle("residential")}
            onChange={(val) => {
              setSelectedResidential(val);
              setOpenDropdownId(null);
              onFilterChange?.({
                residential: val,
                location: selectedLocation,
                typology: selectedTypology,
                status: selectedStatus,
              });

              // Navigation logic preserved for future platter category pages:
              // const targetPath = val.toLowerCase().includes("all")
              //   ? "/projects"
              //   : `/${encodeURIComponent(val.toLowerCase().trim().replace(/\s+/g, "-"))}`;
              // router.push(targetPath);
            }}
          />
        </div>

        {/* Location Dropdown */}
        <div
          className={`filter-bar-item flex-1 min-w-[140px] sm:min-w-[160px] max-w-[220px] relative ${
            openDropdownId === "location" ? "z-50" : "z-10"
          }`}
        >
          <ProjectDropdown
            id="location"
            title="LOCATION"
            value={selectedLocation}
            options={locations}
            isOpen={openDropdownId === "location"}
            onToggle={() => handleToggle("location")}
            onChange={(val) => {
              setSelectedLocation(val);
              setOpenDropdownId(null);
              onFilterChange?.({
                residential: selectedResidential,
                location: val,
                typology: selectedTypology,
                status: selectedStatus,
              });
            }}
          />
        </div>

        {/* Typology Dropdown */}
        <div
          className={`filter-bar-item flex-1 min-w-[140px] sm:min-w-[160px] max-w-[220px] relative ${
            openDropdownId === "typology" ? "z-50" : "z-10"
          }`}
        >
          <ProjectDropdown
            id="typology"
            title="TYPOLOGY"
            value={selectedTypology}
            options={typologies}
            isOpen={openDropdownId === "typology"}
            onToggle={() => handleToggle("typology")}
            onChange={(val) => {
              setSelectedTypology(val);
              setOpenDropdownId(null);
              onFilterChange?.({
                residential: selectedResidential,
                location: selectedLocation,
                typology: val,
                status: selectedStatus,
              });
            }}
          />
        </div>

        {/* Status Dropdown */}
        <div
          className={`filter-bar-item flex-1 min-w-[140px] sm:min-w-[160px] max-w-[220px] relative ${
            openDropdownId === "status" ? "z-50" : "z-10"
          }`}
        >
          <ProjectDropdown
            id="status"
            title="STATUS"
            value={selectedStatus}
            options={statuses}
            isOpen={openDropdownId === "status"}
            onToggle={() => handleToggle("status")}
            onChange={(val) => {
              setSelectedStatus(val);
              setOpenDropdownId(null);
              onFilterChange?.({
                residential: selectedResidential,
                location: selectedLocation,
                typology: selectedTypology,
                status: val,
              });
            }}
          />
        </div>

        {/* Show Results Action Button */}
        <div className="filter-bar-item shrink-0 relative z-0">
          <button
            type="button"
            onClick={handleShowResults}
            className="bg-[#153f36] hover:bg-[#1d4f43] text-white px-7 sm:px-9 py-3 text-[11px] sm:text-[13px] font-jost font-normal tracking-[0.8px] uppercase transition-colors shrink-0 shadow-xs rounded-sm cursor-pointer hover:shadow-md active:scale-98"
          >
            SHOW RESULTS
          </button>
        </div>
      </div>
    </div>
  );
}

interface ProjectDropdownProps {
  id: string;
  title: string;
  value: string;
  options: string[];
  isOpen: boolean;
  onToggle: () => void;
  onChange: (value: string) => void;
}

function ProjectDropdown({
  title,
  value,
  options,
  isOpen,
  onToggle,
  onChange,
}: ProjectDropdownProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  // Smooth stagger animation on option items when opened
  useEffect(() => {
    if (isOpen && menuRef.current) {
      const items = menuRef.current.querySelectorAll<HTMLElement>(
        ".dropdown-option-item",
      );
      if (items.length > 0) {
        gsap.fromTo(
          items,
          { opacity: 0, x: -6 },
          {
            opacity: 1,
            x: 0,
            duration: 0.22,
            stagger: 0.035,
            ease: "power2.out",
            clearProps: "all",
          },
        );
      }
    }
  }, [isOpen]);

  const displayLabel =
    !value || value.toLowerCase().startsWith("all") ? title : value;

  return (
    <div className={`relative w-full ${isOpen ? "z-50" : "z-10"}`}>
      <button
        type="button"
        onClick={onToggle}
        className={`w-full flex items-center justify-between border-[1.5px] px-4 py-2.5 text-[11px] sm:text-[14px] font-jost uppercase rounded-sm font-normal tracking-[0.8px] transition-all duration-200 cursor-pointer ${
          isOpen
            ? "border-[#153f36] bg-secondary/15 text-primary shadow-xs"
            : "border-[#183C3599] hover:border-[#153f36] hover:bg-secondary/10 text-black"
        }`}
        aria-expanded={isOpen}
      >
        <span className="truncate pr-2">{displayLabel}</span>
        <svg
          className={`w-3 h-3 text-[#252824] transition-transform duration-300 ease-out shrink-0 ${
            isOpen ? "rotate-180 text-primary" : ""
          }`}
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
        >
          <path
            d="M2.5 4.5L6 8L9.5 4.5"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Animated Dropdown Menu Popover */}
      <div
        ref={menuRef}
        className={`absolute left-0 top-full mt-1.5 w-full min-w-full bg-[#FAF7F2] border border-[#DFD7CA] shadow-2xl py-1.5 z-50 rounded-sm origin-top transition-all duration-200 ease-out ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
        }`}
      >
        {options.map((option) => {
          const isSelected = option === value;
          return (
            <button
              type="button"
              key={option}
              onClick={() => onChange(option)}
              className={`dropdown-option-item w-full px-4 py-2.5 text-left text-[11px] sm:text-xs font-jost uppercase tracking-wider transition-colors flex items-center justify-between cursor-pointer ${
                isSelected
                  ? "bg-[#153f36] text-white font-medium"
                  : "text-[#252824] hover:bg-[#EAE2D3] hover:text-primary"
              }`}
            >
              <span className="truncate">{option}</span>
              {isSelected && (
                <svg
                  className="w-3 h-3 text-white shrink-0 ml-2"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    d="M2 6l3 3 5-6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
