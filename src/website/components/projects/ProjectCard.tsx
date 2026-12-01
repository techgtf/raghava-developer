"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Project } from "@/website/types/project";
import { getTrimmedText } from "@/website/utils/getTrimmedText";
import { gsap, registerGSAP } from "@/website/utils/gsap";
import SectionBgVdo from "../common/SectionBgVdo";
import Watermark from "../common/Watermark";

export interface ProjectCardProps {
  project: Project;
  index: number;
}

export default function ProjectCard({ project, index }: ProjectCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const infoContainerRef = useRef<HTMLDivElement>(null);
  const imageWrapperRef = useRef<HTMLDivElement>(null);
  const imageInnerRef = useRef<HTMLDivElement>(null);

  const isEven = index % 2 === 0;

  // Split project name for luxury two-tone typography
  let nameFirst = project.projectName;
  let nameRest = project.platter?.name || "by Raghava";

  if (project.projectName.toLowerCase().includes("by raghava")) {
    const parts = project.projectName.split(/by raghava/i);
    nameFirst = parts[0].trim();
    nameRest = "by Raghava";
  }

  // Construct BHK / configuration string
  const bhkText =
    project.otherDetails?.bhk ||
    project.projectSubTypology?.map((s) => s.subTypology.name).join(" & ") ||
    "4 & 6 BHK";

  const typologyText = project.typology?.name || "Residential";
  const locationText = project.location || "Hyderabad";

  const imageSrc = project.files.platterImage || project.files.desktopImage;

  // Scroll animations:
  // 1. Image wipe reveal: from left if image is on the left, from right if on the right
  // 2. Slide-in effect on each of the 4 info elements
  useEffect(() => {
    registerGSAP();

    const ctx = gsap.context(() => {
      const card = cardRef.current;
      const imageWrapper = imageWrapperRef.current;
      const infoContainer = infoContainerRef.current;
      if (!card || !imageWrapper || !infoContainer) return;

      const animatedItems = infoContainer.querySelectorAll<HTMLElement>(
        ".project-card-animate",
      );

      // Desktop layout:
      // isEven -> image is in right column (lg:order-2) -> reveal from right
      // !isEven -> image is in left column (lg:order-1) -> reveal from left
      const isImageOnLeft = !isEven;
      const initialClipPath = isImageOnLeft
        ? "inset(0% 100% 0% 0%)"
        : "inset(0% 0% 0% 100%)";

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: card,
          start: "top 82%",
          toggleActions: "play none none reverse",
        },
      });

      // 1. Image reveal wipe
      tl.fromTo(
        imageWrapper,
        { clipPath: initialClipPath },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1,
          // ease: "power3.inOut",
        },
        0,
      );

      // Inner image subtle zoom settle
      if (imageInnerRef.current) {
        tl.fromTo(
          imageInnerRef.current,
          { scale: 1.15 },
          {
            scale: 1,
            duration: 1.35,
            ease: "power3.out",
          },
          0,
        );
      }

      // 2. Slide-in effect on each of the 4 elements in info container
      if (animatedItems && animatedItems.length > 0) {
        tl.fromTo(
          animatedItems,
          {
            opacity: 0,
            y: 35,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.12,
            // ease: "power3.out",
          },
          0.15,
        );
      }
    }, cardRef);

    return () => ctx.revert();
  }, [isEven]);

  return (
    <div
      ref={cardRef}
      className="w-full grid grid-cols-1 lg:grid-cols-2 overflow-hidden border-b border-[#E8DFC8]/40 last:border-b-0"
    >
      {/* Information Column */}
      <div
        className={`relative flex flex-col items-center justify-center text-center px-6 py-10 sm:px-12 sm:py-20 lg:p-20 bg-[#F5F0E7] overflow-hidden ${
          isEven ? "order-1" : "order-2 bg-primary"
        }`}
      >
        {/* Leaf video on the outer edge, opposite the image */}
        {isEven && (
          <div
            className={`absolute top-[15%] opacity-16 pointer-events-none hidden lg:block ${
              isEven
                ? "left-[-15%] -rotate-30"
                : "right-[-15%] rotate-30 -scale-x-100"
            }`}
          >
            <SectionBgVdo />
          </div>
        )}
        {/* add */}

        {/* Content Container with the 4 animated elements */}
        <div
          ref={infoContainerRef}
          className="relative z-10 max-w-md mx-auto flex flex-col items-center"
        >
          {/* 1. Project Title */}
          <h3 className="project-card-animate font-ramillas font-normal text-3xl sm:text-3xl lg:text-[40px] leading-tight flex items-baseline justify-center flex-wrap gap-x-2.5">
            <span className="text-[#BC9450] uppercase font-light">
              {nameFirst}
            </span>
            <span
              className={`${isEven ? "text-primary" : "text-white"} font-light`}
            >
              {nameRest}
            </span>
          </h3>

          {/* 2. Description */}
          {project.otherDetails?.description && (
            <p
              className={`project-card-animate font-jost text-xs sm:text-[13px] ${isEven ? "text-[#252824]/60" : "text-white/60"} mt-4 leading-normal lg:leading-[22px] max-w-[393px]`}
            >
              {getTrimmedText({
                text: project.otherDetails.description,
                length: 8,
              })}
            </p>
          )}

          {/* 3. Metadata Row: Typology | BHK | Location */}
          <div
            className={`project-card-animate flex items-center justify-center gap-3 font-jost text-xs sm:text-[13px] ${isEven ? "text-[#252824]/60" : "text-white/60"} mt-6 lg:mt-10 leading-normal lg:leading-[22px]`}
          >
            <span>{typologyText}</span>
            <span className={`${isEven ? "text-primary/40" : "text-white{"}`}>
              |
            </span>
            <span>{bhkText}</span>
            <span className={`${isEven ? "text-primary/40" : "text-white{"}`}>
              |
            </span>
            <span>{locationText}</span>
          </div>

          {/* 4. Circular Action Button */}
          <div className="project-card-animate mt-6 lg:mt-8">
            <Link
              href={`${project.typology.slug}/${project.slug}`}
              className={`w-11 h-11 sm:w-11 sm:h-11 rounded-full bg-[#EAE0CF]  ${isEven ? "text-primary" : "text-white"} flex items-center justify-center transition-all duration-300 hover:scale-105 shadow-xs group border-2 border-secondary`}
              aria-label={`Explore ${project.projectName}`}
            >
              <svg
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                viewBox="0 0 16 16"
                fill="none"
              >
                <g transform="rotate(-45 8 8)">
                  <path
                    d="M2 8H14M10 4L14 8L10 12"
                    stroke="#183C35"
                    strokeWidth="1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* Image Column */}
      <div
        ref={imageWrapperRef}
        className={`w-full min-h-[380px] sm:min-h-[460px] lg:min-h-[580px] overflow-hidden bg-[#ECE6DB] group relative z-10 ${
          isEven ? "lg:order-2" : "lg:order-1"
        }`}
      >
        <Link
          href={`${project.typology.slug}/${project.slug}`}
          className="block w-full h-full relative"
          tabIndex={-1}
          aria-hidden="true"
        >
          <div ref={imageInnerRef} className="w-full h-full relative">
            <Image
              src={imageSrc}
              alt={project.alt || `${project.projectName} by Raghava`}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center w-full h-full transition-transform duration-700 ease-out "
              priority={index < 2}
            />
          </div>
        </Link>
        <Watermark label={project.watermark || "Artistic Impression"} />
      </div>
    </div>
  );
}
