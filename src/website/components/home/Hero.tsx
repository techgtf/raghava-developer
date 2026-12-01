"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger, registerGSAP } from "@/website/utils/gsap";
import { CommonHeading } from "@/website/types/CommonTypes";
import Button from "../common/Button";
import Link from "next/link";
import Watermark from "../common/Watermark";

export interface HeroHeading {
  main?: string;
  sub?: string;
}

export interface HeroFiles {
  videoSrc?: string;
  imageSrc?: string;
  poster?: string;
}

export interface HeroData {
  type?: "video" | "image" | string;
  files?: HeroFiles;
  heading?: HeroHeading;
}

export interface ManifestoListItemFiles {
  image?: string;
  imageSrc?: string;
  video?: string;
  videoSrc?: string;
  poster?: string;
}

export interface ManifestoListItem {
  heading: string;
  tag?: string;
  files?: ManifestoListItemFiles;
}

export interface ManifestoData {
  label?: string;
  heading?: CommonHeading;
  description?: string;
  cta?: {
    label?: string;
    href?: string;
  };
  list?: ManifestoListItem[];
}

export interface HeroProps {
  hero?: HeroData;
  manifesto?: ManifestoData;
  className?: string;
  mediaType?: "video" | "image";
  videoSrc?: string;
  imageSrc?: string;
  poster?: string;
}

export default function Hero({
  hero,
  manifesto,
  mediaType: propMediaType = "video",
  videoSrc: propVideoSrc = "/home/hero.mp4",
  imageSrc: propImageSrc = "/home/thumbnail.png",
  poster: propPoster = "/home/thumbnail.png",
  className = "",
}: HeroProps) {
  const mediaType = (hero?.type || propMediaType) as "video" | "image";
  const videoSrc = hero?.files?.videoSrc || propVideoSrc;
  const imageSrc = hero?.files?.imageSrc || propImageSrc;
  const poster = hero?.files?.poster || propPoster;

  // Resolve manifesto items for the arch slideshow
  const items = manifesto?.list ?? [];

  // Resolve manifesto heading parts (e.g., "the enchanters of the rare" + "rare")
  const manifestoMain = manifesto?.heading?.main || "";
  const manifestoSub = manifesto?.heading?.sub || "";
  const manifestoCursive = manifesto?.heading?.cursive || "";

  const containerRef = useRef<HTMLDivElement>(null);
  const manifestoSectionRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const darkOverlayRef = useRef<HTMLDivElement>(null);
  const screen1TextRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);

  const manifestoLabelRef = useRef<HTMLAnchorElement>(null);
  const screen2HeadingRef = useRef<HTMLDivElement>(null);
  const screen2DescRef = useRef<HTMLParagraphElement>(null);
  const screen2CtaRef = useRef<HTMLDivElement>(null);

  const archBoxRef = useRef<HTMLDivElement>(null);
  const archFrameRef = useRef<HTMLDivElement>(null);
  const slidesRef = useRef<(HTMLDivElement | null)[]>([]);
  const headingsPrimaryRef = useRef<(HTMLDivElement | null)[]>([]);
  const headingsWhiteRef = useRef<(HTMLDivElement | null)[]>([]);

  const [archOverlayStyle, setArchOverlayStyle] = useState<React.CSSProperties>(
    {
      width: "100vw",
      height: "100vh",
      left: 0,
      top: 0,
    },
  );

  const [isPlaying, setIsPlaying] = useState(false);
  const [, setIsBuffered] = useState(false);

  // Video playback management (preloads in background, plays when loader finishes)
  useEffect(() => {
    if (mediaType !== "video") return;

    const playVideo = () => {
      if (videoRef.current) {
        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setIsPlaying(true);
            })
            .catch((err) => {
              console.warn("Video playback deferred/prevented:", err);
            });
        }
      }
    };

    // Check if loader is currently present in the DOM
    const loaderEl = document.getElementById("website-loader");
    const isLoaderCompleted =
      typeof window !== "undefined" &&
      (window as unknown as { __isLoaderCompleted?: boolean })
        .__isLoaderCompleted;

    if (!loaderEl || isLoaderCompleted) {
      playVideo();
    } else {
      const handleLoaderComplete = () => {
        playVideo();
        setTimeout(() => {
          ScrollTrigger.refresh();
        }, 150);
      };

      window.addEventListener("loaderComplete", handleLoaderComplete);
      return () => {
        window.removeEventListener("loaderComplete", handleLoaderComplete);
      };
    }
  }, [mediaType, videoSrc]);

  // Keep the clipped white text overlay aligned 1:1 with manifestoSectionRef
  useEffect(() => {
    const section = manifestoSectionRef.current;
    const archBox = archBoxRef.current;
    if (!section || !archBox) return;

    const updateOverlayBounds = () => {
      setArchOverlayStyle({
        width: section.offsetWidth,
        height: section.offsetHeight,
        left: -archBox.offsetLeft,
        top: -archBox.offsetTop,
      });
    };

    updateOverlayBounds();

    const observer = new ResizeObserver(updateOverlayBounds);
    observer.observe(section);
    observer.observe(archBox);

    return () => observer.disconnect();
  }, []);

  // GSAP ScrollTrigger timeline:
  // 1. Full-screen hero visual and title are shown initially.
  // 2. On scroll, the Manifesto section reveals over the hero using bottom-to-top clip-path.
  // 3. Left overview content (heading + description + CTA) slides up slowly.
  // 4. Once section is fully revealed, the Arch Box automatically reveals from bottom to top.
  // 5. After arch box reveals, the outer frame shows with y: -20 to y: 0 transition.
  // 6. Headings roll through masked overflow-hidden viewports with pure vertical scroll transitions.
  useEffect(() => {
    registerGSAP();
    if (!containerRef.current || !manifestoSectionRef.current) return;

    const ctx = gsap.context(() => {
      const isMobile = window.innerWidth < 768;
      const archClipHidden = isMobile
        ? "inset(100% -20px 0% -20px)"
        : "inset(100% -35px 0% -35px)";
      const archClipVisible = isMobile
        ? "inset(-20px -20px 0% -20px)"
        : "inset(-35px -35px 0% -35px)";

      const scrollDistance = Math.max(380, 200 + items.length * 110);

      // Set initial states for arch elements and headings
      if (archBoxRef.current) {
        gsap.set(archBoxRef.current, { clipPath: archClipHidden });
      }
      if (archFrameRef.current) {
        gsap.set(archFrameRef.current, { opacity: 0, y: -20 });
      }

      const getHeadingTargets = (idx: number) =>
        [headingsPrimaryRef.current[idx], headingsWhiteRef.current[idx]].filter(
          Boolean,
        );

      const validHeadings = [
        ...headingsPrimaryRef.current,
        ...headingsWhiteRef.current,
      ].filter(Boolean);
      gsap.set(validHeadings, { yPercent: 105, autoAlpha: 0 });

      items.forEach((_, idx) => {
        if (slidesRef.current[idx]) {
          gsap.set(slidesRef.current[idx], {
            clipPath: idx === 0 ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)",
          });
        }
      });

      // Main unified ScrollTrigger timeline:
      // Everything (section reveal, arch reveal, slide clipping and text sync) is scrubbed to scroll
      // so fast scrolling will never desync or cause overlapping text.
      const tl = gsap.timeline({
        paused: true,
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: `+=${scrollDistance}%`,
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
        },
      });

      // 1. Screen 1 text fades out and drifts upward slowly
      tl.to(
        screen1TextRef.current,
        {
          opacity: 0,
          y: -50,
          duration: 0.7,
          ease: "power2.inOut",
        },
        0,
      );

      // 2. Reveal the Manifesto section background over the hero from the bottom (slower, stately)
      tl.fromTo(
        manifestoSectionRef.current,
        {
          clipPath: "inset(100% 0% 0% 0%)",
        },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.4,
          ease: "power1.inOut",
        },
        0,
      );

      // 3. Top Label & Left Overview Heading & Description slide up slowly
      tl.fromTo(
        manifestoLabelRef.current,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" },
        0.5,
      );

      tl.fromTo(
        screen2HeadingRef.current,
        { opacity: 0, y: 70 },
        { opacity: 1, y: 0, duration: 1.0, ease: "power3.out" },
        0.6,
      );

      tl.fromTo(
        screen2DescRef.current,
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" },
        0.8,
      );

      // 4. Then: Know More button slides up
      tl.fromTo(
        screen2CtaRef.current,
        { opacity: 0, y: 35 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" },
        1.1,
      );

      // 5. Arch Box reveals from bottom to top (scrubbed, perfectly synced with scroll)
      if (archBoxRef.current) {
        tl.fromTo(
          archBoxRef.current,
          { clipPath: archClipHidden },
          {
            clipPath: archClipVisible,
            duration: 1.2,
            ease: "power2.inOut",
          },
          1.1,
        );
      }

      // 6. Outer frame reveals as arch box is unmasking
      if (archFrameRef.current) {
        tl.fromTo(
          archFrameRef.current,
          { opacity: 0, y: -20 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
          1.5,
        );
      }

      // 7. Heading 0 slides up in direct sync with the arch reveal
      const initialHeadings = getHeadingTargets(0);
      if (initialHeadings.length > 0) {
        tl.fromTo(
          initialHeadings,
          { yPercent: 105, autoAlpha: 0 },
          {
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.75,
            ease: "power2.out",
          },
          1.5,
        );
      }

      // 8. Subsequent Slides (Slide 1, Slide 2, ...):
      // - Previous heading exits UP completely with autoAlpha: 0 (zero overlap, even on fast scroll).
      // - Next slide wipes media from bottom to top using clipPath.
      // - Next heading slides UP in direct sync with the rising image clipping!
      const exitDuration = 0.35;
      const slideDuration = 0.8;
      const enterDuration = 0.55;
      const holdDuration = 0.8;

      // Slide 0 rests comfortably before transitioning to Slide 1
      let currentStepTime = 2.7;

      for (let i = 1; i < items.length; i++) {
        const prevHeading = getHeadingTargets(i - 1);
        const nextSlide = slidesRef.current[i];
        const nextHeading = getHeadingTargets(i);

        // 1. Outgoing heading rolls UP and disappears completely (with autoAlpha: 0)
        if (prevHeading.length > 0) {
          tl.to(
            prevHeading,
            {
              yPercent: -105,
              autoAlpha: 0,
              duration: exitDuration,
              immediateRender: false,
              ease: "power2.in",
            },
            currentStepTime,
          );
        }

        // 2. Wipe next slide media from bottom to top inside the arch using clipPath
        if (nextSlide) {
          tl.fromTo(
            nextSlide,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: slideDuration,
              ease: "power2.inOut",
              immediateRender: false,
            },
            currentStepTime,
          );
        }

        // 3. Next heading rolls UP into view in direct sync with the image clipping
        // Starts the moment the previous heading has fully exited (exitDuration: 0.45s)
        const enterTime = currentStepTime + exitDuration;
        if (nextHeading.length > 0) {
          tl.fromTo(
            nextHeading,
            { yPercent: 105, autoAlpha: 0 },
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: enterDuration,
              ease: "power2.out",
              immediateRender: false,
            },
            enterTime,
          );
        }

        currentStepTime = enterTime + enterDuration + holdDuration;
      }

      // Final rest buffer before unpinning
      tl.to({}, { duration: 0.5 }, currentStepTime);
    }, containerRef);

    // Refresh calculations once layout settles
    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
    };
  }, [items]);

  const renderArchHeadings = (
    headingColorClass: string,
    tagColorClass: string,
    refArray: React.MutableRefObject<(HTMLDivElement | null)[]>,
    keyPrefix: string,
  ) =>
    items.map((item, idx) => (
      <div
        key={`${keyPrefix}-${idx}`}
        className="absolute top-[82%] sm:top-[85%] lg:top-[70%] xl:top-[58%] -translate-y-1/2 
        right-[12%] lg:right-[5%] overflow-hidden py-1 pointer-events-none"
      >
        <div
          ref={(el) => {
            refArray.current[idx] = el;
          }}
          style={{ opacity: 0 }}
          className="flex flex-col items-start select-none will-change-transform"
        >
          <h3
            className={`font-ramillas text-4xl sm:text-5xl lg:text-[4.7rem] xl:text-[7rem] uppercase leading-none tracking-wide whitespace-nowrap ${headingColorClass}`}
          >
            {item.heading}
          </h3>
          {item.tag && (
            <span
              className={`font-jost font-normal text-sm md:text-lg mt-2 sm:mt-3 self-end pr-2 tracking-wide capitalize italic ${tagColorClass}`}
            >
              {item.tag}
            </span>
          )}
        </div>
      </div>
    ));

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-screen overflow-hidden ${className}`}
    >
      {/* Hero Fullscreen Media Layer (Screen 1) */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
        {/* Background Thumbnail Image (Visible while video preloads/buffers) */}
        <div
          className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ${
            mediaType === "video" && isPlaying
              ? "opacity-0 pointer-events-none"
              : "opacity-100"
          }`}
        >
          <Image
            src={mediaType === "image" ? imageSrc : poster}
            alt={hero?.heading?.main || "Hero Visual"}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          {mediaType === "image" && (
            <Watermark
              label="AI Generated"
              position="bottom-4 right-4 sm:bottom-6 sm:right-6"
            />
          )}
        </div>

        <div className="videowrapper">
          {/* The Video Element */}
          {mediaType === "video" && (
            <video
              ref={videoRef}
              src={videoSrc}
              poster={poster}
              preload="auto"
              muted
              loop
              playsInline
              autoPlay={false}
              onCanPlayThrough={() => setIsBuffered(true)}
              onPlaying={() => setIsPlaying(true)}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                isPlaying ? "opacity-100" : "opacity-0"
              }`}
            />
          )}

          {/* Screen 1 Dark Vignette */}
          <div
            ref={darkOverlayRef}
            className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/60 pointer-events-none z-1"
          />

          {/* Screen 1 Scroll Down Indicator */}
          <div
            ref={scrollIndicatorRef}
            className="hidden absolute bottom-8 sm:bottom-10 left-0 right-0 z-2 w-fit mx-auto lg:flex flex-col items-center pointer-events-none animate-scroll-bob select-none"
          >
            <div className="relative">
              <img
                src={"/common/hero-icon.svg"}
                alt="Scroll Down"
                className="w-7.5"
              />
              <span className="absolute left-0 right-0 top-4.5 mx-auto h-3.5 w-1 bg-white block rounded-full animate-bounce will-change-transform" />
            </div>
          </div>
        </div>
      </div>

      {/* Screen 1 Centered Hero Title (Fades out on initial scroll) */}
      <div
        ref={screen1TextRef}
        className="app-container absolute inset-0 z-10 w-full h-full flex flex-col justify-center items-center text-center pointer-events-none"
      >
        <h1 className="font-altesse text-4xl md:text-7xl text-white will-change-transform">
          {hero?.heading?.main || "If it’s rare,"}
        </h1>
        <h2 className="font-ramillas text-3xl md:text-7xl pt-3 uppercase tracking-wider text-white will-change-transform">
          {hero?.heading?.sub || "it’s Raghava"}
        </h2>
      </div>

      {/* Screen 2 Manifesto Section (Reveals over hero from bottom using clip-path) */}
      <div
        ref={manifestoSectionRef}
        className="absolute inset-0 w-full h-full z-20 overflow-hidden will-change-[clip-path]"
        style={{
          clipPath: "inset(100% 0% 0% 0%)",
        }}
      >
        {/* Background layer for Screen 2 (Warm architectural cream #F5F0E7) */}
        <div className="absolute inset-0 w-full h-full z-0 bg-[#F5F0E7]" />

        {/* Screen 2 Manifesto Content Layer (Left Overview & Top Label) */}
        <div className="absolute inset-0 w-full h-full z-1 pointer-events-auto">
          <div className="w-full h-full app-container relative flex flex-col justify-between py-12 md:py-16">
            {/* Top Right Label */}
            <div className="w-full flex justify-end pt-4 sm:pt-30">
              <Link
                href="#"
                // href="/manifesto"
                ref={manifestoLabelRef}
                className="font-ramillas text-xs text-primary uppercase font-medium opacity-0"
              >
                {manifesto?.label || "OUR MANIFESTO"}
              </Link>
            </div>

            {/* Left Column Overview Content */}
            <div className="max-w-xl self-start mt-auto mb-8 sm:mb-12 lg:mb-16 flex justify-between flex-col h-[90vh] lg:h-[77%]">
              {/* The Enchanters of the Rare heading */}
              <div className="pl-8 sm:pl-0">
                <div
                  ref={screen2HeadingRef}
                  className="relative mb-5 lg:mb-12 opacity-0 w-[75%] md:w-[85%] lg:w-auto"
                >
                  <h2 className="font-ramillas text-2xl sm:text-4xl lg:text-[3.25rem] font-normal tracking-wide text-black uppercase leading-none">
                    {manifestoMain}
                  </h2>
                  <span className="font-ramillas text-right block pt-3 md:pt-4 mx-auto mr-0 text-2xl sm:text-4xl lg:text-[3.25rem] font-normal tracking-wide text-black uppercase leading-none translate-x-10 md:translate-x-16">
                    {manifestoSub}
                  </span>
                  <span className="font-altesse text-6xl lg:text-[8rem] text-primary leading-none block w-fit lg:mr-28 md:mt-2 lg:-mt-9 mx-auto capitalize">
                    {manifestoCursive}
                  </span>
                </div>

                {/* Description Text */}
                <p
                  ref={screen2DescRef}
                  className="font-jost text-sm sm:text-base text-black leading-relaxed max-w-[320px] sm:max-w-[400px] mx-auto mb-8 opacity-0"
                >
                  {manifesto?.description ||
                    "We see the extraordinary in the details others overlook, choosing design with intention and creating places with a character all their own"}
                </p>
              </div>

              {/* Know More CTA Link */}
              <div className="hidden md:inline-block" ref={screen2CtaRef}>
                <Button
                  href={manifesto?.cta?.href || "/about"}
                  showUnderline={true}
                  label={manifesto?.cta?.label || "KNOW MORE"}
                  textColor="text-black"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Arch Box Container for Manifesto Slides (with Outer Arched Frame) */}
        <div
          ref={archBoxRef}
          className="absolute 
          top-[unset] xl:top-[13%] 
          bottom-0 
          left-[20%] sm:left-[35%] lg:left-[40%] xl:left-[47%] 
          w-65 sm:w-[40%] lg:w-101 xl:w-[33%] 
          h-[55%] sm:h-130 lg:h-190 xl:h-[87%] 
          pointer-events-none z-10 will-change-[clip-path]"
          style={{
            clipPath: "inset(100% -35px 0% -35px)",
          }}
        >
          {/* Outer Arched Frame (Outline around the arch matching UI design) */}
          <div
            ref={archFrameRef}
            style={{ opacity: 0 }}
            className="absolute w-[97%] -top-0.5 -left-3 lg:-left-6 bottom-0 border border-b-0 border-r-0 border-secondary rounded-t-[calc(42vw+14px)] md:rounded-t-[calc(18vw+24px)] pointer-events-none z-0"
          />

          {/* Inner Arched Media Container */}
          <div className="relative w-full h-full rounded-t-[42vw] md:rounded-t-[18vw] overflow-hidden z-1">
            {items.map((item, idx) => {
              const isVideo = Boolean(
                item.files?.video || item.files?.videoSrc,
              );
              const mediaSource = isVideo
                ? item.files?.video || item.files?.videoSrc
                : item.files?.image ||
                  item.files?.imageSrc ||
                  "/home/thumbnail.png";

              return (
                <div
                  key={`arch-slide-${idx}`}
                  ref={(el) => {
                    slidesRef.current[idx] = el;
                  }}
                  className="absolute inset-0 w-full h-full will-change-[clip-path]"
                  style={{
                    zIndex: 5 + idx,
                    clipPath:
                      idx === 0 ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)",
                  }}
                >
                  {isVideo ? (
                    <video
                      src={mediaSource}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <Image
                      src={mediaSource!}
                      alt={item.heading || `Slide ${idx + 1}`}
                      fill
                      sizes="(max-width: 768px) 84vw, 36vw"
                      className="object-cover object-center brightness-75 lg:brightness-100"
                    />
                  )}
                  {!isVideo && (
                    <Watermark
                      label="AI Generated"
                      position="bottom-4 right-4 sm:bottom-6 sm:right-6"
                    />
                  )}
                </div>
              );
            })}

            {/* White text layer clipped to the exact arch image bounds */}
            <div
              aria-hidden="true"
              className="absolute z-20 pointer-events-none"
              style={archOverlayStyle}
            >
              {renderArchHeadings(
                "text-white",
                "text-white",
                headingsWhiteRef,
                "arch-heading-white",
              )}
            </div>
          </div>
        </div>

        {/* Base Arch Overlay Headings (primary heading + black tag outside the arch image) */}
        <div className="absolute inset-0 w-full h-full z-5 pointer-events-none">
          {renderArchHeadings(
            "text-primary",
            "text-black",
            headingsPrimaryRef,
            "arch-heading-primary",
          )}
        </div>
      </div>
    </div>
  );
}
