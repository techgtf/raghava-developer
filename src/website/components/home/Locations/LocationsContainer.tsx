"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { MapPin } from "lucide-react";
import Button from "@/website/components/common/Button";
import { gsap, ScrollTrigger, registerGSAP } from "@/website/utils/gsap";

export interface HomeLocationProjectsItem {
  files: {
    videoSrc?: string;
    logo?: string;
    image?: string;
    desktop?: string;
  };
  watermark?: string;
  alt?: string;
  location?: string;
  name: string;
  slug?: string;
  description?: string;
  coords?: { x: number; y: number };
}

export interface LocationsContainerProps {
  data?: HomeLocationProjectsItem[];
  className?: string;
}

// Map focus camera positions (scale, panX, panY) for each project
// Derived from each project's pin coords so the camera always centres on the active pin.
// The pin is brought to FOCUS_TARGET (screen %), left of the project card.
const MAP_RATIO = 1914 / 1068;
const FOCUS_SCALE = 1.3;
const FOCUS_TARGET = { x: 38, y: 50 };
// Mobile (portrait): the map box covers full height (110vh) and zooms slightly to allow
// vertical panning, centering the active pin in the upper viewport above the bottom card.
const MOBILE_FOCUS = { x: 50, y: 26 };
const MOBILE_FOCUS_SCALE = 1.25;
const getMapFocus = (coords?: { x: number; y: number }, mobile = false) => {
  const c = coords || { x: 50, y: 50 };
  if (typeof window === "undefined") {
    return { scale: mobile ? MOBILE_FOCUS_SCALE : FOCUS_SCALE, x: 0, y: 0 };
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const layerW = 1.1 * vw;
  const layerH = 1.1 * vh;
  // Aspect-locked map box dimensions (matches the CSS max(...) rules on the map box)
  const mapW = Math.max(layerW, 1.1 * vh * MAP_RATIO);
  const mapH = Math.max(1.1 * vh, layerW / MAP_RATIO);

  const scale = mobile ? MOBILE_FOCUS_SCALE : FOCUS_SCALE;
  const target = mobile ? MOBILE_FOCUS : FOCUS_TARGET;

  // mapInner is -inset-[3%] w-[110%] h-[110%], so its center is at 52% of the viewport
  const cx = 0.52 * vw;
  const cy = 0.52 * vh;

  const dx = ((c.x - 50) / 100) * mapW;
  const dy = ((c.y - 50) / 100) * mapH;
  const rawTx = (target.x / 100) * vw - cx - scale * dx;
  const rawTy = (target.y / 100) * vh - cy - scale * dy;

  // Keep mapBox edges off-screen across all aspect ratios (mobile, tablet & desktop)
  const marginX = 0.01 * vw;
  const marginY = 0.01 * vh;
  const halfMapW = (scale * mapW) / 2;
  const halfMapH = (scale * mapH) / 2;

  const minTx = vw - cx - halfMapW + marginX;
  const maxTx = halfMapW - cx - marginX;
  const minTy = vh - cy - halfMapH + marginY;
  const maxTy = halfMapH - cy - marginY;

  const tx = Math.max(minTx, Math.min(maxTx, rawTx));
  const ty = Math.max(minTy, Math.min(maxTy, rawTy));

  return {
    scale,
    x: (tx / layerW) * 100,
    y: (ty / layerH) * 100,
  };
};

export default function LocationsContainer({
  data,
  className = "",
}: LocationsContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewportZoomRef = useRef<HTMLDivElement>(null);
  const mapInnerRef = useRef<HTMLDivElement>(null);
  const introTitleRef = useRef<HTMLDivElement>(null);
  const cardWrapperRef = useRef<HTMLDivElement>(null);
  const cardSlideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isIntroVisible, setIsIntroVisible] = useState<boolean>(true);

  // Normalize project data merging any passed data with full default configurations
  const projects = (data && data.length > 0 ? data : []).map((item, idx) => {
    const videoSrc = item.files?.videoSrc;
    return {
      ...item,
      files: {
        ...item.files,
        videoSrc: videoSrc?.startsWith("/") ? videoSrc : `/${videoSrc}`,
        logo: item.files?.logo,
        image: item.files?.image,
      },
      description: item.description,
      coords: item.coords,
    };
  });

  useEffect(() => {
    registerGSAP();

    const container = containerRef.current;
    const viewportZoom = viewportZoomRef.current;
    const mapInner = mapInnerRef.current;
    const introTitle = introTitleRef.current;
    const cardWrapper = cardWrapperRef.current;
    if (!container || !viewportZoom || !mapInner || !introTitle || !cardWrapper)
      return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isMobile: "(max-width: 639px)",
        isDesktop: "(min-width: 640px)",
      },
      (context) => {
        const isMobile = Boolean(context.conditions?.isMobile);
        // 1. Viewport Entry Zoom-out effect (as section scrolls into view from bottom)
        gsap.fromTo(
          viewportZoom,
          { scale: 1.35, force3D: true },
          {
            scale: 1,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: container,
              start: "top bottom",
              end: "top top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );

        // 2. Pinned Timeline for 5 Projects
        const N = projects.length;
        const masterTl = gsap.timeline({
          scrollTrigger: {
            id: "locations-pin",
            trigger: container,
            start: "top top",
            end: () =>
              `+=${Math.max(window.innerHeight * 4.2, window.innerHeight * 2)}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              if (p < 0.1) {
                setIsIntroVisible(true);
              } else {
                setIsIntroVisible(false);
                const projectProgress = (p - 0.1) / 0.9;
                const idx = Math.min(
                  N - 1,
                  Math.max(0, Math.floor(projectProgress * N)),
                );
                setActiveIndex(idx);
              }
            },
          },
        });

        // Initially hide project slides except the first one
        cardSlideRefs.current.forEach((slide, i) => {
          if (!slide) return;
          gsap.set(slide, { opacity: i === 0 ? 1 : 0, y: i === 0 ? 0 : 20 });
        });

        // Phase 1: Intro Title dissolves and Card Wrapper reveals
        masterTl.to(
          introTitle,
          {
            opacity: 0,
            scale: 0.92,
            duration: 0.5,
            ease: "power2.inOut",
          },
          0.1,
        );

        masterTl.fromTo(
          cardWrapper,
          { opacity: 0, x: 40 },
          {
            opacity: 1,
            x: 0,
            duration: 0.5,
            ease: "power2.out",
          },
          0.3,
        );

        // Map zooms to initial project
        masterTl.to(
          mapInner,
          {
            scale: () => getMapFocus(projects[0]?.coords, isMobile).scale,
            x: () => `${getMapFocus(projects[0]?.coords, isMobile).x}%`,
            y: () => `${getMapFocus(projects[0]?.coords, isMobile).y}%`,
            duration: 0.6,
            ease: "power2.out",
          },
          0.2,
        );

        // Phase 2: Sequential Transitions between Projects (0 -> N-1)
        const STEP_DURATION = 0.85;
        let timelineTime = 0.9;

        for (let i = 0; i < N - 1; i++) {
          const nextIdx = i + 1;
          const currentSlide = cardSlideRefs.current[i];
          const nextSlide = cardSlideRefs.current[nextIdx];

          // Transition out current project card
          if (currentSlide) {
            masterTl.to(
              currentSlide,
              {
                opacity: 0,
                y: -20,
                duration: 0.35,
                ease: "power2.inOut",
              },
              timelineTime,
            );
          }

          // Pan and Zoom map to next project coordinates
          masterTl.to(
            mapInner,
            {
              scale: () =>
                getMapFocus(projects[nextIdx]?.coords, isMobile).scale,
              x: () => `${getMapFocus(projects[nextIdx]?.coords, isMobile).x}%`,
              y: () => `${getMapFocus(projects[nextIdx]?.coords, isMobile).y}%`,
              duration: 0.6,
              ease: "power2.inOut",
            },
            timelineTime,
          );

          // Transition in next project card
          if (nextSlide) {
            masterTl.fromTo(
              nextSlide,
              { opacity: 0, y: 25 },
              {
                opacity: 1,
                y: 0,
                duration: 0.35,
                ease: "power2.inOut",
              },
              timelineTime + 0.15,
            );
          }

          timelineTime += STEP_DURATION;
        }

        // Hold last project before unpinning
        masterTl.to({}, { duration: 0.4 }, timelineTime);
      },
    );

    ScrollTrigger.refresh();

    return () => {
      mm.revert();
    };
  }, [projects.length]);

  // Handle active video playback efficiently (pause inactives to save battery/CPU)
  useEffect(() => {
    videoRefs.current.forEach((vid, i) => {
      if (!vid) return;
      if (i === activeIndex && !isIntroVisible) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, [activeIndex, isIntroVisible]);

  // Click on pin or progress bar jumps smoothly to that project
  const scrollToProject = (index: number) => {
    const trigger = ScrollTrigger.getById("locations-pin");
    if (!trigger) return;
    const targetProgress = 0.12 + (index + 0.5) * (0.88 / projects.length);
    const targetScroll =
      trigger.start + targetProgress * (trigger.end - trigger.start);
    window.scrollTo({ top: targetScroll, behavior: "smooth" });
  };

  return (
    <section
      ref={containerRef}
      className={`relative w-full h-screen overflow-hidden select-none bg-[#1e3a36] sm:bg-[#091a15] ${className}`}
    >
      {/* 1. Viewport Entry Zoomout Wrapper */}
      <div
        ref={viewportZoomRef}
        className="absolute inset-0 w-full h-full will-change-transform"
      >
        {/* 2. Interactive Map Zoom & Pan Canvas/Layer */}
        <div
          ref={mapInnerRef}
          className="absolute -inset-[3%] w-[110%] h-[110%] will-change-transform"
        >
          {/* Deep Emerald Ambient Glow and Vignette */}
          <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#091a15]/30 to-[#091a15]/80 pointer-events-none" />

          {/* Aspect-locked map box (map.svg is 1914x1068) — covers the layer like object-cover,
              so pin percentages always line up with the map artwork */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[max(110vw,calc(110vh*1914/1068))] h-[max(110vh,calc(110vw*1068/1914))]">
            {/* Map Base Image */}
            <Image
              src="/home/locations/map.svg"
              alt="Hyderabad Locations Map"
              fill
              priority
              sizes="110vw"
              className="object-cover w-full h-full pointer-events-none"
            />

            {/* 3. Project Location Pins on the Map */}
            {projects.map((project, idx) => {
              const isPinActive = idx === activeIndex && !isIntroVisible;
              const coords = project.coords || { x: 50, y: 50 };

              return (
                <div
                  key={idx}
                  onClick={() => scrollToProject(idx)}
                  style={{
                    left: `${coords.x}%`,
                    top: `${coords.y}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer transition-all duration-500 z-10 ${
                    isIntroVisible
                      ? "opacity-30 hover:opacity-80"
                      : isPinActive
                        ? "opacity-100 scale-110"
                        : "opacity-45 hover:opacity-90 scale-95"
                  }`}
                >
                  {/* Teardrop Pin Marker (same shape as the map's original pins) */}
                  <div className="relative flex items-end justify-center">
                    {/* Ripple at the pin's base for the active project */}
                    {isPinActive && (
                      <span
                        className="absolute -bottom-1 left-1/2 w-7 h-2.5 rounded-[50%] border border-secondary/80 pointer-events-none"
                        style={{ animation: "pinRipple 2s ease-out infinite" }}
                      />
                    )}
                    <svg
                      viewBox="0 0 24 32"
                      className={`relative transition-all duration-500 ${
                        isPinActive
                          ? "w-7 h-9 drop-shadow-[0_0_10px_rgba(196,168,120,0.6)]"
                          : "w-5 h-6.5"
                      }`}
                    >
                      <path
                        d="M12 31.5c-.4 0-7.5-7.6-10-12.7C1 16.6.5 14.6.5 12.5a11.5 11.5 0 0 1 23 0c0 2.1-.5 4.1-1.5 6.3-2.5 5.1-9.6 12.7-10 12.7z"
                        fill={isPinActive ? "#c4a878" : "#556d66"}
                        className="transition-colors duration-500"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r="4.5"
                        fill={isPinActive ? "#0d241f" : "#1e3a36"}
                      />
                      {isPinActive && (
                        <circle cx="12" cy="12" r="2" fill="#c4a878" />
                      )}
                    </svg>
                    <style>{`
                    @keyframes pinRipple {
                      0% { transform: translateX(-50%) scale(0.5); opacity: 1; }
                      100% { transform: translateX(-50%) scale(2.2); opacity: 0; }
                    }
                  `}</style>
                  </div>

                  {/* Project Name Label */}
                  <span
                    className={`font-ramillas text-[11px] sm:text-xs 2xl:text-sm tracking-[0.22em] uppercase mt-1.5 transition-all duration-300 select-none ${
                      isPinActive
                        ? "text-white font-medium drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                        : "text-white/60"
                    }`}
                  >
                    {project.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Intro Centered Title (Image 1 UI: Projects LOCATION) */}
      <div
        ref={introTitleRef}
        className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none text-center px-4 will-change-[transform,opacity]"
      >
        <span className="font-altesse text-5xl  md:text-6xl lg:text-[6.2rem]  text-white font-normal leading-none select-none mb-3 drop-shadow-md">
          Project
        </span>
        <h2 className="font-ramillas text-2xl md:text-3xl lg:text-[3.25rem]  text-white tracking-[4px] uppercase font-normal select-none drop-shadow-md">
          LOCATIONS
        </h2>
      </div>

      {/* 5. Project Card (Bottom on mobile above pins, Right-Side on desktop) */}
      <div
        ref={cardWrapperRef}
        className="absolute left-4 right-4 sm:left-auto sm:right-8 lg:right-16 2xl:right-24 bottom-4 top-auto sm:bottom-auto sm:top-20 md:-translate-y-[unset] lg:top-1/2 lg:-translate-y-1/2 z-20 w-auto max-w-[320px] sm:max-w-none sm:w-78 lg:w-88.5 2xl:w-100.5 mx-auto sm:mx-0 will-change-[transform,opacity]"
      >
        <div className="bg-[#064a3d] backdrop-blur-md rounded-sm px-3.5 sm:px-4 pt-3.5 sm:pt-9 pb-2.5 sm:pb-4 flex flex-col justify-between shadow-2xl relative min-h-[320px] md:min-h-112 lg:min-h-132.5 2xl:min-h-155">
          {/* Card Slides Container */}
          <div className="relative w-full flex-1 flex flex-col justify-between">
            {projects.map((project, idx) => {
              const videoSrc = project.files.videoSrc;
              const logoSrc = project.files.logo;
              const imageSrc =
                project.files.image ||
                project.files.desktop ||
                "/home/projects/sage.webp";

              return (
                <div
                  key={idx}
                  ref={(el) => {
                    cardSlideRefs.current[idx] = el;
                  }}
                  className="absolute inset-0  will-change-[transform,opacity] space-y-2 lg:space-y-5"
                  style={{
                    pointerEvents: idx === activeIndex ? "auto" : "none",
                  }}
                >
                  {/* Top: Project Logo or Name with "by RAGHAVA" + Location */}
                  <div className="w-full flex flex-col items-center justify-center pb-2 sm:pb-4">
                    {logoSrc ? (
                      <img
                        src={logoSrc}
                        alt={`${project.name} logo`}
                        className="h-6 sm:h-10 lg:h-11 w-auto object-contain brightness-0 invert"
                      />
                    ) : (
                      <div className="text-center">
                        <span className="font-ramillas text-sm sm:text-2xl text-white tracking-widest uppercase">
                          {project.name}
                        </span>
                        <span className="block font-jost text-[8px] sm:text-[9px] text-white/60 tracking-[0.25em] uppercase mt-0.5">
                          by RAGHAVA
                        </span>
                      </div>
                    )}

                    {/* Location */}
                    {project.location && (
                      <div className="flex items-center justify-center gap-1.5 mt-1 sm:mt-1.5 text-secondary text-[10px] sm:text-[11px] 2xl:text-xs tracking-[0.2em] uppercase font-jost">
                        <MapPin className="w-3 h-3 text-secondary shrink-0" />
                        <span>{project.location}</span>
                      </div>
                    )}
                  </div>

                  <div className="w-full aspect-[16/9] sm:aspect-[16/10] relative overflow-hidden rounded-[2px]">
                    {videoSrc ? (
                      <video
                        ref={(el) => {
                          videoRefs.current[idx] = el;
                        }}
                        src={videoSrc}
                        poster={imageSrc}
                        muted
                        loop
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Image
                        src={imageSrc}
                        alt={project.name}
                        fill
                        className="object-cover"
                      />
                    )}
                  </div>

                  <p className="font-jost text-[10px] sm:text-xs 2xl:text-[13px] text-white/80 leading-[1.4] sm:leading-[1.65] text-center px-1 line-clamp-2 sm:line-clamp-3">
                    {project.description}
                  </p>

                  <div className="pt-0.5 sm:pt-1 flex justify-center">
                    <Button
                      href={
                        `${project.slug}` ||
                        `/residential/${project.name.toLowerCase()}`
                      }
                      variant="white"
                      showUnderline
                      iconInvert="invert-100"
                      className="text-[10px] sm:text-xs tracking-[0.2em] font-medium uppercase"
                    >
                      EXPLORE PROJECT
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Progress Bars Indicator (5 line segments as in Image 2) */}
          <div className="w-full flex items-center gap-1.5 sm:gap-2.5 pt-2 sm:pt-4 z-30">
            {projects.map((_, i) => (
              <button
                key={i}
                onClick={() => scrollToProject(i)}
                className="flex-1 py-1 sm:py-1.5 group cursor-pointer focus:outline-none"
                aria-label={`Jump to project ${i + 1}`}
              >
                <div
                  className={`rounded-full transition-all duration-300 h-[1.5px] ${
                    i === activeIndex
                      ? "bg-white"
                      : "bg-white/25 group-hover:bg-white/50"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
