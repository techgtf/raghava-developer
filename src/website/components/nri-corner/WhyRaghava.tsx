"use client";

import Image from "next/image";
import React, { useEffect, useRef } from "react";
import { gsap, registerGSAP } from "@/website/utils/gsap";

export interface WhyRaghavaPrps {
  heading: {
    main: string;
    sub: string;
    desc: string;
  };
  files: {
    background: string;
    front: string;
  };
  alt: string;
  listing: {
    id: string;
    title: string;
  }[];
}

export type WhyRaghavaProps = WhyRaghavaPrps;

interface ItemConfig {
  match: RegExp;
  fallbackIdx: number;
  x: number;
  y: number;
  textClass: string;
  slideIn: { x: number; y: number };
}

// Arc geometry (viewBox 0..100, shared with the SVG path below).
// Dots are positioned with the same percentage coordinate space as the SVG
// (preserveAspectRatio="none"), so computing y from the ellipse keeps every
// dot exactly on the curve at any screen size.
const ARC = { cx: 50, cy: 92, rx: 31.7, ry: 70.6 };
const ARC_PATH = `M ${ARC.cx - ARC.rx} ${ARC.cy} A ${ARC.rx} ${ARC.ry} 0 0 1 ${ARC.cx + ARC.rx} ${ARC.cy}`;
const arcY = (x: number) =>
  Math.round(
    (ARC.cy - ARC.ry * Math.sqrt(1 - ((x - ARC.cx) / ARC.rx) ** 2)) * 100,
  ) / 100;

// Desktop-only arc layout (mobile uses a simple vertical list instead)
const ITEM_CONFIGS: ItemConfig[] = [
  {
    match: /disclosure/i,
    fallbackIdx: 0,
    x: 21.5,
    y: arcY(21.5),
    textClass: "text-left right-[calc(100%+14px)] top-1/2 -translate-y-1/2",
    slideIn: { x: -30, y: 0 },
  },
  {
    match: /deviation/i,
    fallbackIdx: 1,
    x: 32.1,
    y: arcY(32.1),
    textClass: "text-right right-[calc(100%+14px)] bottom-0",
    slideIn: { x: -20, y: -20 },
  },
  {
    match: /sales|support/i,
    fallbackIdx: 2,
    x: 50.0,
    y: arcY(50),
    textClass: "text-center left-1/2 -translate-x-1/2 bottom-[calc(100%+14px)]",
    slideIn: { x: 0, y: -25 },
  },
  {
    match: /payment/i,
    fallbackIdx: 3,
    x: 67.9,
    y: arcY(67.9),
    textClass: "text-left left-[calc(100%+14px)] bottom-0",
    slideIn: { x: 20, y: -20 },
  },
  {
    match: /legal|title/i,
    fallbackIdx: 4,
    x: 78.5,
    y: arcY(78.5),
    textClass: "text-left left-[calc(100%+14px)] top-1/2 -translate-y-1/2",
    slideIn: { x: 30, y: 0 },
  },
];

export default function WhyRaghava({ ...props }: WhyRaghavaPrps) {
  const { heading, files, alt, listing } = props;

  const sectionRef = useRef<HTMLDivElement>(null);

  // Background and front image zoom & overlay refs
  const bgImageRef = useRef<HTMLDivElement>(null);
  const frontImageRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Screen 1 refs
  const introTopRef = useRef<HTMLDivElement>(null);
  const introBottomRef = useRef<HTMLDivElement>(null);
  const scrubTopRef = useRef<HTMLDivElement>(null);
  const scrubBottomRef = useRef<HTMLDivElement>(null);

  // Screen 2 refs
  const screen2Ref = useRef<HTMLDivElement>(null);
  const arcWrapperRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileItemRefs = useRef<(HTMLLIElement | null)[]>([]);

  // Map listing items to their 5 designated curve positions
  const orderedItems = ITEM_CONFIGS.map((cfg, idx) => {
    const found = listing.find((item) => cfg.match.test(item.title));
    return {
      item: found ||
        listing[cfg.fallbackIdx] ||
        listing[idx] || { id: `${idx + 1}`, title: "" },
      config: cfg,
    };
  });

  useEffect(() => {
    registerGSAP();

    const ctx = gsap.context(() => {
      const section = sectionRef.current;
      if (!section) return;

      // 1. Initial viewport entrance animation for Screen 1 elements
      const introTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });

      if (introTopRef.current && introBottomRef.current) {
        introTl
          .fromTo(
            introTopRef.current,
            { opacity: 0, y: 50 },
            { opacity: 1, y: 0, duration: 1.0, ease: "power3.out" },
          )
          .fromTo(
            introBottomRef.current,
            { opacity: 0, y: 35 },
            { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" },
            "-=0.6",
          );
      }

      // 2. Scrubbed timeline for pinned section transition
      const scrubTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=170%",
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      // 2a. Smooth zoom-in on both background and front images across the entire scrub
      if (bgImageRef.current && frontImageRef.current) {
        scrubTl.to(
          [bgImageRef.current, frontImageRef.current],
          {
            scale: 1.1,
            ease: "none",
            duration: 1.0,
          },
          0,
        );
      }

      // 2b. Dark overlay deepening smoothly across scroll
      if (overlayRef.current) {
        scrubTl.fromTo(
          overlayRef.current,
          { opacity: 0.3 },
          {
            opacity: 0.4,
            ease: "power1.inOut",
            duration: 0.7,
          },
          0.05,
        );
      }

      // 2c. Screen 1 elements fade out slowly with transform effect
      // Top two headings slide left and up:
      if (scrubTopRef.current) {
        scrubTl.to(
          scrubTopRef.current,
          {
            x: -200,
            y: -200,
            opacity: 0,
            duration: 0.32,
            ease: "power2.inOut",
          },
          0,
        );
      }

      // Bottom description slides bottom and right:
      if (scrubBottomRef.current) {
        scrubTl.to(
          scrubBottomRef.current,
          {
            x: 140,
            y: 100,
            opacity: 0,
            duration: 0.32,
            ease: "power2.inOut",
          },
          0,
        );
      }

      // 2d. Second screen container activates as Screen 1 is fading out
      if (screen2Ref.current) {
        scrubTl.fromTo(
          screen2Ref.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.22, ease: "power1.inOut" },
          0.2,
        );
      }

      // 2e. FIRST: Reveal SVG Arc using clipPath from left to right
      if (arcWrapperRef.current) {
        scrubTl.fromTo(
          arcWrapperRef.current,
          {
            clipPath: "inset(0% 100% 0% 0%)",
          },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.28,
            ease: "power1.inOut",
          },
          0.22,
        );
      }

      // 2f. THEN: Show dots (popping in along the curve from left to right)
      const validDots = dotRefs.current.filter(Boolean);
      if (validDots.length > 0) {
        scrubTl.fromTo(
          validDots,
          { scale: 0, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.18,
            stagger: 0.04,
            ease: "back.out(2)",
          },
          0.48,
        );
      }

      // 2g. FINALLY: Show text items of listing beside their dots
      const validItems = itemRefs.current.filter(Boolean);
      if (validItems.length > 0) {
        validItems.forEach((itemEl, i) => {
          const cfg = orderedItems[i]?.config;
          scrubTl.fromTo(
            itemEl,
            {
              opacity: 0,
              x: cfg?.slideIn.x ?? 0,
              y: cfg?.slideIn.y ?? 15,
            },
            {
              opacity: 1,
              x: 0,
              y: 0,
              duration: 0.2,
              ease: "power2.out",
            },
            0.62 + i * 0.04,
          );
        });
      }

      // 2g-mobile. Simple staggered list reveal on small screens
      const mobileItems = mobileItemRefs.current.filter(Boolean);
      if (mobileItems.length > 0) {
        scrubTl.fromTo(
          mobileItems,
          { opacity: 0, x: -20 },
          {
            opacity: 1,
            x: 0,
            duration: 0.16,
            stagger: 0.06,
            ease: "power2.out",
          },
          0.45,
        );
      }

      // 2h. Hold state at end of scrub so user can comfortably read the complete second screen
      scrubTl.to({}, { duration: 0.18 }, 0.82);
    }, sectionRef);

    return () => ctx.revert();
  }, [listing]);

  return (
    <div
      ref={sectionRef}
      className="why-nri relative w-full h-screen overflow-hidden bg-[#181109]"
    >
      {/* Layer 1: Background Room Image with Smooth Zoom */}
      <div className="absolute inset-0 max-md:top-[30%] z-1 pointer-events-none select-none overflow-hidden max-md:[mask-image:linear-gradient(to_bottom,transparent,black_22%)]">
        <div
          ref={bgImageRef}
          className="w-full h-full will-change-transform transform-gpu origin-center"
        >
          <Image
            src={files.background}
            alt={alt}
            fill
            priority
            sizes="100vw"
            className="w-full h-full object-cover object-center"
          />
        </div>
        {/* Dark Overlay over background that deepens on scroll */}
        <div
          ref={overlayRef}
          className="absolute inset-0 bg-black pointer-events-none will-change-[opacity]"
        />
      </div>

      {/* Layer 2: Initial Screen 1 (Headings & Description) */}
      <div className="absolute inset-0 z-2 max-w-[1150px] mx-auto px-6 sm:px-8 lg:px-12 pointer-events-none">
        <div className="flex flex-col justify-center h-full max-md:justify-start max-md:h-full max-md:pt-28">
          {/* Top two headings (WHY + RAGHAVA) */}
          <div ref={introTopRef} className="top pb-12 sm:pb-30">
            <div ref={scrubTopRef} className="will-change-transform">
              <h4 className="font-ramillas text-[26px] sm:text-[44px] font-light uppercase tracking-[-0.5px] text-[#F9F4EE]">
                {heading.main}
              </h4>
              <h4 className="font-ramillas text-[clamp(48px,16vw,240px)] font-light uppercase tracking-[-2px] leading-none bg-[linear-gradient(180deg,#FFB331_0%,rgba(255,180,53,0.8)_60%,rgba(255,181,55,0.2)_100%)] bg-clip-text text-transparent">
                {heading.sub}
              </h4>
            </div>
          </div>

          {/* Bottom description */}
          <div
            ref={introBottomRef}
            className="w-full flex justify-end max-md:justify-start"
          >
            <div ref={scrubBottomRef} className="will-change-transform w-full">
              <p className="text-[#F9F4EE] font-jost font-normal text-[13px] sm:text-[15px] uppercase tracking-[0.5px] max-w-[226px] leading-normal sm:leading-6 md:text-left text-right ml-auto lg:-mr-24 md:mt-10">
                {heading.desc}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Layer 3: Second Screen (SVG Arc with Dots & Listing Items) */}
      <div
        ref={screen2Ref}
        className="absolute inset-0 z-3 pointer-events-auto opacity-0"
      >
        {/* Mobile: clean vertical list (arc layout does not fit narrow screens) */}
        <ul className="md:hidden absolute z-2 top-28 left-6 right-6 flex flex-col gap-5 pl-5">
          {listing.map((item, idx) => (
            <li
              key={item.id || idx}
              ref={(el) => {
                mobileItemRefs.current[idx] = el;
              }}
              className="relative flex items-center gap-3"
            >
              <span className="absolute -left-[24.4px] w-2 h-2 rounded-full bg-[#F5A623]" />
              <p className="font-ramillas text-[#EDE8DF] text-[18px] leading-tight tracking-[0.2px]">
                {item.title}
              </p>
            </li>
          ))}
        </ul>

        {/* Desktop: FIRST: SVG Arc curve revealed from left to right using clipPath */}
        <div
          ref={arcWrapperRef}
          className="hidden md:block absolute inset-0 w-full h-full pointer-events-none z-1"
          style={{ clipPath: "inset(0% 100% 0% 0%)" }}
        >
          <svg
            className="w-full h-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="arcGradient"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
                <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.6" />
                <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.3" />
                <stop offset="78%" stopColor="#FFFFFF" stopOpacity="0.08" />
                <stop offset="88%" stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Desktop arc */}
            <path
              d={ARC_PATH}
              fill="none"
              stroke="url(#arcGradient)"
              strokeWidth="1"
              strokeDasharray="6 6"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>

        {/* THEN: Dots & FINALLY: Listing Items along the Arc */}
        <div className="hidden md:block relative w-full h-full">
          {orderedItems.map(({ item, config }, idx) => (
            <div
              key={item.id || idx}
              style={{ left: `${config.x}%`, top: `${config.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-2"
            >
              {/* Golden Dot with subtle pulse aura (shows after arc draws) */}
              <div
                ref={(el) => {
                  dotRefs.current[idx] = el;
                }}
                className="relative flex items-center justify-center cursor-default"
              >
                {/* Soft outer glow halo */}
                {/* <span className="absolute w-5 h-5 rounded-full bg-[#E5A93C]/20 pointer-events-none" /> */}
                {/* Inner solid glowing golden dot */}
                <span className="w-2 h-2 rounded-full bg-[#F5A623]" />
              </div>

              {/* Text Label (shows finally after dots) */}
              <div
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                className={`absolute w-34 lg:w-50 pointer-events-auto select-none ${config.textClass}`}
              >
                <p className="font-ramillas text-[#EDE8DF] text-[14px] lg:text-[22px] xl:text-[24px] font-normal leading-[1.25] text-left tracking-[0.2px] hover:text-white transition-colors duration-300 ">
                  {item.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Layer 4: Front Cutout (Father and Child in Foreground) with Synchronized Smooth Zoom */}
      <div className="absolute inset-0 max-md:top-[30%] z-4 pointer-events-none select-none overflow-hidden">
        <div
          ref={frontImageRef}
          className="w-full h-full will-change-transform transform-gpu origin-center"
        >
          <Image
            src={files.front}
            alt={alt}
            fill
            priority
            sizes="100vw"
            quality={100}
            className="w-full h-full object-cover object-center"
          />
        </div>
      </div>
    </div>
  );
}
