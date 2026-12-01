import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { CommonHeading } from "@/website/types/CommonTypes";
import { registerGSAP, gsap } from "@/website/utils/gsap";

export interface SectionHeaderData {
  heading: CommonHeading;
  files?: {
    desktop: string;
  };
  alt?: string;
}

export interface SectionHeaderProps {
  data: SectionHeaderData;
  activeLayout?: "staggered" | "grid";
  handleLayoutChange?: (layout: "staggered" | "grid") => void;
}

export default function SectionHeader({
  data,
  activeLayout = "staggered",
  handleLayoutChange = () => {},
}: SectionHeaderProps) {
  const { heading, files, alt } = data;
  const charImg = files?.desktop || "/animals/bird.png";
  const charAlt = alt || "";

  const containerRef = useRef<HTMLDivElement>(null);
  const charImgRef = useRef<HTMLDivElement>(null);
  const headingWrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGSAP();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: {
          ease: "power3.out",
          duration: 0.6,
        },
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });

      // Whole heading block: clip-path reveal (left → right)
      tl.fromTo(
        headingWrap.current,
        { clipPath: "inset(0 100% 0 0)" },
        {
          clipPath: "inset(0 0% 0 0)",
          duration: 1.2,
          ease: "power4.inOut",
        },
      )
        // Bird image: fly in with a slight rotation and scale
        .from(
          charImgRef.current,
          {
            x: -60,
            y: 40,
            rotate: -12,
            scale: 0.85,
            opacity: 0,
            duration: 1,
            ease: "back.out(1.4)",
          },
          "-=0.8",
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="app-container">
      {/* Section Header */}
      <div className="sectionHeader flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 mb-16 lg:mb-24">
        <div className="flex items-end relative w-full lg:w-[65%]">
          <div
            ref={charImgRef}
            className="img absolute -left-10 md:-left-15 bottom-0 pointer-events-none"
          >
            <Image
              src={charImg}
              alt={charAlt}
              height={300}
              width={200}
              quality={100}
              className="w-auto h-48 sm:h-64 lg:h-90 object-contain"
            />
          </div>

          <div ref={headingWrap} className="content pb-3 lg:pb-9 w-full pl-23 sm:pl-36 lg:pl-42">
            <h2
             
              className="text-2xl sm:text-4xl lg:text-5xl text-primary font-ramillas font-light text-left tracking-wide uppercase"
            >
              {heading.main}
            </h2>
            <h3
             
              className="text-5xl sm:text-6xl lg:text-[116px] text-primary font-altesse tracking-wide pl-6 sm:pl-12 lg:pl-10 py-2 sm:py-3 lg:py-2"
            >
              {heading.cursive}
            </h3>
            <h4
             
              className="text-2xl sm:text-4xl lg:text-5xl text-primary font-ramillas font-light text-right tracking-wide uppercase pt-2"
            >
              {heading.sub}
            </h4>
          </div>
        </div>

        {/* Layout Toggle Buttons */}
        {/* Hide Toggle Buttons */}
        <div className="layout-btns hidden items-center gap-1.5 sm:gap-2 self-end lg:self-auto lg:pb-10">
          {/* Staggered / Alternating Flex Layout Button */}
          <button
            type="button"
            onClick={() => handleLayoutChange("staggered")}
            aria-label="Alternating flex layout"
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-[4px] flex items-center justify-center transition-all duration-200 cursor-pointer ${
              activeLayout === "staggered"
                ? "border border-[#183C35]/25 bg-transparent text-primary shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                : "border border-transparent bg-[#E8E2D8]/60 text-primary/30 hover:text-primary hover:bg-[#E8E2D8]"
            }`}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="currentColor"
              className="w-3.5 h-3.5"
            >
              <rect x="1.5" y="1" width="4.5" height="4.5" rx="0.6" />
              <rect x="1.5" y="7" width="4.5" height="4.5" rx="0.6" />
              <rect x="8" y="3" width="4.5" height="4.5" rx="0.6" />
              <rect x="8" y="9" width="4.5" height="4.5" rx="0.6" />
            </svg>
          </button>

          {/* 2x2 / 3-col Grid Layout Button */}
          <button
            type="button"
            onClick={() => handleLayoutChange("grid")}
            aria-label="Grid layout"
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-[4px] flex items-center justify-center transition-all duration-200 cursor-pointer ${
              activeLayout === "grid"
                ? "border border-[#183C35]/25 bg-transparent text-primary shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                : "border border-transparent bg-[#E8E2D8]/60 text-primary/30 hover:text-primary hover:bg-[#E8E2D8]"
            }`}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="currentColor"
              className="w-3.5 h-3.5"
            >
              <rect x="1.5" y="1.5" width="4.5" height="4.5" rx="0.6" />
              <rect x="8" y="1.5" width="4.5" height="4.5" rx="0.6" />
              <rect x="1.5" y="8" width="4.5" height="4.5" rx="0.6" />
              <rect x="8" y="8" width="4.5" height="4.5" rx="0.6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
