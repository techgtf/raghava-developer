"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { registerGSAP, gsap, SplitText } from "@/website/utils/gsap";

export interface VisionMissionItem {
  title: string;
  description: string;
}

export interface VisionMissionData {
  tagline: string;
  horseImage: {
    src: string;
    alt: string;
  };
  vision: VisionMissionItem;
  mission: VisionMissionItem;
}

export interface VisionMissionProps {
  data: VisionMissionData;
}

export default function VisionMission({ data }: VisionMissionProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Vision refs
  const visionHeadingRef = useRef<HTMLHeadingElement>(null);
  const visionDescRef = useRef<HTMLParagraphElement>(null);
  const visionHeadingContainerRef = useRef<HTMLDivElement>(null);
  const visionDescContainerRef = useRef<HTMLDivElement>(null);

  // Mission refs
  const missionHeadingRef = useRef<HTMLHeadingElement>(null);
  const missionDescRef = useRef<HTMLParagraphElement>(null);
  const missionHeadingContainerRef = useRef<HTMLDivElement>(null);
  const missionDescContainerRef = useRef<HTMLDivElement>(null);

  const { tagline, horseImage, vision, mission } = data;

  useEffect(() => {
    registerGSAP();

    const container = containerRef.current;
    const vHeading = visionHeadingRef.current;
    const vDesc = visionDescRef.current;
    const mHeading = missionHeadingRef.current;
    const mDesc = missionDescRef.current;

    const vHeadingContainer = visionHeadingContainerRef.current;
    const vDescContainer = visionDescContainerRef.current;
    const mHeadingContainer = missionHeadingContainerRef.current;
    const mDescContainer = missionDescContainerRef.current;

    if (
      !container ||
      !vHeading ||
      !vDesc ||
      !mHeading ||
      !mDesc ||
      !vHeadingContainer ||
      !vDescContainer ||
      !mHeadingContainer ||
      !mDescContainer
    ) {
      return;
    }

    // Split headings by characters and descriptions by lines and words
    const vHeadingSplit = SplitText.create(vHeading, {
      type: "chars,words",
    });
    const vDescSplit = SplitText.create(vDesc, {
      type: "lines,words",
      linesClass: "overflow-hidden",
    });

    const mHeadingSplit = SplitText.create(mHeading, {
      type: "chars,words",
    });
    const mDescSplit = SplitText.create(mDesc, {
      type: "lines,words",
      linesClass: "overflow-hidden",
    });

    // Ensure DOM inner text elements are visible within their wrappers
    gsap.set([vHeading, vDesc, mHeading, mDesc], { opacity: 1 });

    // Initial state:
    // Vision is active and visible
    gsap.set(vHeadingContainer, { opacity: 1, pointerEvents: "auto" });
    gsap.set(vDescContainer, { opacity: 1, pointerEvents: "auto" });
    gsap.set(vHeadingSplit.chars, { yPercent: 0, opacity: 1 });
    gsap.set(vDescSplit.words, { yPercent: 0, opacity: 1 });

    // Mission is completely hidden and primed below
    gsap.set(mHeadingContainer, { opacity: 0, pointerEvents: "none" });
    gsap.set(mDescContainer, { opacity: 0, pointerEvents: "none" });
    gsap.set(mHeadingSplit.chars, { yPercent: 120, opacity: 0 });
    gsap.set(mDescSplit.words, { yPercent: 100, opacity: 0 });

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: () => `+=${window.innerHeight * 1.6}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      // 1. Dwell on Vision initially
      tl.to({}, { duration: 0.4 });

      // 2. Vision heading & description exit upwards
      tl.to(
        vHeadingSplit.chars,
        {
          yPercent: -120,
          opacity: 0,
          stagger: 0.02,
          duration: 0.55,
          ease: "power2.inOut",
        },
        0.4,
      );

      tl.to(
        vDescSplit.words,
        {
          yPercent: -100,
          opacity: 0,
          stagger: 0.006,
          duration: 0.55,
          ease: "power2.inOut",
        },
        0.42,
      );

      // Fade out Vision containers at the exit boundary
      tl.to(
        [vHeadingContainer, vDescContainer],
        {
          opacity: 0,
          duration: 0.15,
          pointerEvents: "none",
        },
        0.85,
      );

      // Fade in Mission containers right before their split text enters
      tl.to(
        [mHeadingContainer, mDescContainer],
        {
          opacity: 1,
          duration: 0.15,
          pointerEvents: "auto",
        },
        0.88,
      );

      // 3. Mission heading & description enter from below as split text animation
      tl.to(
        mHeadingSplit.chars,
        {
          yPercent: 0,
          opacity: 1,
          stagger: 0.025,
          duration: 0.65,
          ease: "power3.out",
        },
        0.9,
      );

      tl.to(
        mDescSplit.words,
        {
          yPercent: 0,
          opacity: 1,
          stagger: 0.008,
          duration: 0.65,
          ease: "power3.out",
        },
        0.95,
      );

      // 4. Final dwell on Mission before unpinning
      tl.to({}, { duration: 0.5 });
    }, containerRef);

    return () => {
      vHeadingSplit.revert();
      vDescSplit.revert();
      mHeadingSplit.revert();
      mDescSplit.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative w-full h-screen h-[100svh] min-h-[580px] overflow-hidden select-none bg-[#F5F0E7]"
    >
      {/* ================= TOP HALF (DARK FOREST GREEN #183c35) ================= */}
      <div className="relative w-full h-1/2 bg-[#183c35] flex flex-col justify-between overflow-hidden">
        {/* Top-Right Tagline */}
        <div className="w-full flex justify-end items-start pt-8 sm:pt-10 lg:pt-12 px-6 sm:px-12 lg:px-20 xl:px-28 z-20">
          <span className="font-ramillas text-xs sm:text-sm lg:text-base uppercase text-white font-normal">
            {tagline}
          </span>
        </div>

        {/* Headings aligned above the 50% split line */}
        <div className="relative w-full px-6 sm:px-12 lg:px-20 xl:px-28 pb-1 sm:pb-2 lg:pb-3 z-20">
          {/* Vision Heading */}
          <div
            ref={visionHeadingContainerRef}
            className="relative block py-3 px-2"
          >
            <h2
              ref={visionHeadingRef}
              className="font-altesse text-7xl sm:text-8xl md:text-9xl lg:text-[136px] text-white leading-none whitespace-nowrap select-none"
            >
              {vision.title}
            </h2>
          </div>

          {/* Mission Heading (stacked on top, animates in from below) */}
          <div
            ref={missionHeadingContainerRef}
            className="absolute inset-x-6 sm:inset-x-12 lg:inset-x-20 xl:inset-x-28 bottom-1 sm:bottom-2 lg:bottom-3 overflow-hidden py-3 px-2 pointer-events-none opacity-0"
          >
            <h2
              ref={missionHeadingRef}
              className="font-altesse text-7xl sm:text-8xl md:text-9xl lg:text-[136px] text-white leading-none whitespace-nowrap select-none"
            >
              {mission.title}
            </h2>
          </div>
        </div>
      </div>

      {/* ================= BOTTOM HALF (CREAM #F5F0E7) ================= */}
      <div className="relative w-full h-1/2 bg-[#F5F0E7] overflow-hidden">
        {/* Left: Contemplative Horse Mascot sitting on bottom floor */}
        <div className="absolute -bottom-4 left-6 sm:left-12 lg:left-20 xl:left-28 z-20 pointer-events-none h-full flex items-end">
          <div className="relative h-[50%] sm:h-[90%] lg:h-full max-h-[274px] aspect-[246/274]">
            <Image
              src={horseImage.src}
              alt={horseImage.alt}
              fill
              quality={100}
              sizes="(max-width: 640px) 160px, (max-width: 1024px) 210px, 246px"
              className="object-contain object-bottom"
            />
          </div>
        </div>

        {/* Center-Right: Descriptions */}
        <div className="absolute top-0 left-[34%] sm:left-[42%] lg:left-[48%] xl:left-[50%] right-6 sm:right-12 lg:right-20 xl:right-28 pt-6 sm:pt-10 lg:pt-14 z-20">
          <div className="grid max-w-lg lg:max-w-xl xl:max-w-2xl">
            {/* Vision Description */}
            <div
              ref={visionDescContainerRef}
              className="col-start-1 row-start-1 self-start overflow-hidden py-1"
            >
              <p
                ref={visionDescRef}
                className="font-jost text-xs sm:text-sm lg:text-base leading-normal lg:leading-6.5 text-[#252824]"
              >
                {vision.description}
              </p>
            </div>

            {/* Mission Description (stacked on top, animates in from below) */}
            <div
              ref={missionDescContainerRef}
              className="col-start-1 row-start-1 self-start overflow-hidden py-1 opacity-0 pointer-events-none"
            >
              <p
                ref={missionDescRef}
                className="font-jost text-xs sm:text-sm lg:text-base leading-normal lg:leading-6.5 text-[#252824]"
              >
                {mission.description}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom-Right: Scroll Indicator */}
        <div className="absolute bottom-6 sm:bottom-8 lg:bottom-10 right-6 sm:right-12 lg:right-20 xl:right-28 z-20 flex items-center gap-2 select-none">
          <span className="font-jost text-[11px] sm:text-sm uppercase leading-normal lg:leading-6.5 font-normal text-[#252824]">
            SCROLL
          </span>
          <span className="text-xs lg:text-sm font-bold text-[#252824] animate-bounce motion-reduce:animate-none">
            ↓
          </span>
        </div>
      </div>
    </section>
  );
}
