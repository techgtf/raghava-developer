"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap, ScrollTrigger, registerGSAP } from "@/website/utils/gsap";
import { CommonHeading } from "@/website/types/CommonTypes";
import Button from "../common/Button";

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
  const items =
    manifesto?.list ?? [];

  // Split heading into all letters except last 3 in white, and last 3 letters in primary color
  const formatSplitHeading = (text: string) => {
    const trimmed = text.trim();
    if (trimmed.length <= 3) {
      return {
        whitePart: "",
        primaryPart: trimmed,
      };
    }
    return {
      whitePart: trimmed.slice(0, -3),
      primaryPart: trimmed.slice(-3),
    };
  };

  // Resolve manifesto heading parts (e.g., "the enchanters of the rare" + "rare")
  const manifestoMain = manifesto?.heading?.main || "";
  const manifestoSub = manifesto?.heading?.sub || "";
  const manifestoCursive = manifesto?.heading?.cursive || "";

  const containerRef = useRef<HTMLDivElement>(null);
  const mediaClipRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const darkOverlayRef = useRef<HTMLDivElement>(null);
  const screen1TextRef = useRef<HTMLDivElement>(null);

  const manifestoLabelRef = useRef<HTMLSpanElement>(null);
  const screen2HeadingRef = useRef<HTMLDivElement>(null);
  const screen2DescRef = useRef<HTMLParagraphElement>(null);
  const screen2CtaRef = useRef<HTMLDivElement>(null);

  const slidesRef = useRef<(HTMLDivElement | null)[]>([]);
  const headingsRef = useRef<(HTMLDivElement | null)[]>([]);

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

  // GSAP ScrollTrigger timeline: shrinks full-screen hero video into the arched box
  // then scrubs through the arch media slides using bottom-to-top clip-path with headings
  useEffect(() => {
    registerGSAP();
    if (!containerRef.current) return;

    const ctx = gsap.context(() => {
      const isMobile = window.innerWidth < 768;
      // Target arched box shape: true circular dome arch (radius = half-width = 18vw)
      // Format: inset(top right bottom left round radius radius 0vw 0vw)
      // const targetClip = isMobile
      //   ? "inset(45% 15% 0% 15% round 35vw 35vw 0vw 0vw)"
      //   : "inset(13% 25.5% 0% 38.5% round 18vw 18vw 0vw 0vw)";

      // Current
      const targetClip = isMobile
        ? "inset(45% 8% 0% 8% round 42vw 42vw 0vw 0vw)"
        : "inset(13% 25.5% 0% 38.5% round 18vw 18vw 0vw 0vw)";

      const scrollDistance = Math.max(260, 150 + items.length * 90);

      const tl = gsap.timeline({
        paused: true,
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: `+=${scrollDistance}%`,
          pin: true,
          scrub: 1,
        },
      });

      // 1. Screen 1 text & dark vignette fade out
      tl.to(
        screen1TextRef.current,
        {
          opacity: 0,
          y: -40,
          duration: 0.25,
          ease: "power2.inOut",
        },
        0,
      );

      tl.to(
        darkOverlayRef.current,
        {
          opacity: 0,
          duration: 0.3,
          ease: "power2.inOut",
        },
        0.05,
      );

      // 2. Full-screen video shrinks into the arched box
      tl.fromTo(
        mediaClipRef.current,
        {
          clipPath: "inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)",
        },
        {
          clipPath: targetClip,
          duration: 0.65,
          ease: "power2.inOut",
        },
        0.08,
      );

      // 3. Screen 2 Manifesto Left Overview content reveals
      tl.fromTo(
        manifestoLabelRef.current,
        { opacity: 0, y: -15 },
        { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
        0.42,
      );

      tl.fromTo(
        screen2HeadingRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" },
        0.48,
      );

      tl.fromTo(
        screen2DescRef.current,
        { opacity: 0, y: 25 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" },
        0.58,
      );

      tl.fromTo(
        screen2CtaRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
        0.66,
      );

      // 4. Slide 0: Wipes into the arch and reveals Slide 0 Heading (e.g. DESIGN)
      if (slidesRef.current[0]) {
        tl.fromTo(
          slidesRef.current[0],
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.5,
            ease: "power2.inOut",
          },
          0.55,
        );
      }

      if (headingsRef.current[0]) {
        tl.fromTo(
          headingsRef.current[0],
          { opacity: 0, y: 35 },
          { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" },
          0.68,
        );
      }

      // 5. Subsequent Slides (Slide 1, Slide 2, ...): Wipe in from bottom to top and update headings
      let stepTime = 1.25;
      const stepDuration = 0.85;

      for (let i = 1; i < items.length; i++) {
        const prevHeading = headingsRef.current[i - 1];
        const nextSlide = slidesRef.current[i];
        const nextHeading = headingsRef.current[i];

        // Fade out previous heading
        if (prevHeading) {
          tl.to(
            prevHeading,
            { opacity: 0, y: -25, duration: 0.25, ease: "power2.in" },
            stepTime,
          );
        }

        // Wipe next slide media from bottom to top using clipPath
        if (nextSlide) {
          tl.fromTo(
            nextSlide,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.55,
              ease: "power2.inOut",
            },
            stepTime + 0.1,
          );
        }

        // Reveal next heading
        if (nextHeading) {
          tl.fromTo(
            nextHeading,
            { opacity: 0, y: 35 },
            { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" },
            stepTime + 0.35,
          );
        }

        stepTime += stepDuration;
      }
    }, containerRef);

    // Refresh calculations once layout settles
    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
    };
  }, [items]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-screen overflow-hidden ${className}`}
    >
      {/* Background layer for Screen 2 (Warm architectural cream #F7F4EE) */}
      <div className="absolute inset-0 w-full h-full z-0 bg-[#F5F0E7]" />

      {/* Screen 2 Manifesto Content Layer (Left Overview & Top Label, persists throughout scroll) */}
      <div className="absolute inset-0 w-full h-full z-1 pointer-events-auto">
        <div className="w-full h-full app-container relative flex flex-col justify-between py-12 md:py-16">
          {/* Top Right Label */}
          <div className="w-full flex justify-end pt-4 sm:pt-30">
            <span
              ref={manifestoLabelRef}
              className="font-ramillas text-xs tracking-[0.25em] text-primary uppercase font-medium opacity-0"
            >
              {manifesto?.label || "OUR MANIFESTO"}
            </span>
          </div>

          {/* Left Column Overview Content */}
          <div className="max-w-xl self-start mt-auto mb-8 sm:mb-12 lg:mb-16 flex justify-between flex-col h-[83vh] lg:h-[77%]">
            {/* The Enchanters of the Rare heading */}
            <div className="pl-8 sm:pl-0">
              <div
                ref={screen2HeadingRef}
                className="relative mb-5 lg:mb-10 opacity-0 w-[75%] lg:w-auto"
              >
                <h2 className="font-ramillas text-2xl sm:text-4xl lg:text-[3.25rem] font-normal tracking-wide text-black uppercase leading-none">
                  {manifestoMain}
                </h2>
                <span className="font-ramillas text-right block pt-5 mx-auto mr-0 text-2xl sm:text-4xl lg:text-[3.25rem] font-normal tracking-wide text-black uppercase leading-none">
                  {manifestoSub}
                </span>
                <span className="font-altesse text-6xl sm:text-8xl lg:text-[7.5rem] text-primary leading-none block w-fit -mt-6 lg:-mt-12 mx-auto capitalize">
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
            <div className="hidden lg:inline-block" ref={screen2CtaRef}>
              <Button
                href={manifesto?.cta?.href || "/about"}
                showUnderline={true}
                label={manifesto?.cta?.label || "KNOW MORE"}
                textColor="dark"
              />
            </div>
          </div>
        </div>
      </div>

      {/* The Single Continuous Media Clip Wrapper (Starts Fullscreen, Shrinks into Arch) */}
      <div
        ref={mediaClipRef}
        className="absolute inset-0 w-full h-full z-10 pointer-events-none will-change-[clip-path]"
        style={{
          clipPath: "inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)",
        }}
      >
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

          {/* Screen 1 Dark Vignette (Fades out as video shrinks into the arch) */}
          <div
            ref={darkOverlayRef}
            className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/60 pointer-events-none z-1"
          />
        </div>
      </div>

      {/* Arch Box Container for Manifesto Slides (Sized and shaped to the Arch) */}
      {/* <div className="absolute top-[45%] md:top-[13%] bottom-0 left-[15%] md:left-[38.5%] w-[70%] md:w-[36%] h-[55%] md:h-[87%] rounded-t-[35vw] md:rounded-t-[18vw] overflow-hidden pointer-events-none z-15"> */}
      {/* Current (84% width) */}
      <div className="absolute top-[45%] md:top-[13%] bottom-0 left-[8%] md:left-[38.5%] w-[84%] md:w-[36%] h-[55%] md:h-[87%] rounded-t-[42vw] md:rounded-t-[18vw] overflow-hidden pointer-events-none z-15">
        {items.map((item, idx) => {
          const isVideo = Boolean(item.files?.video || item.files?.videoSrc);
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
                clipPath: "inset(100% 0% 0% 0%)",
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
            </div>
          );
        })}
      </div>

      {/* Arch Overlay Headings (DESIGN, TASTE, PROOF: last 3 letters in primary color, rest in white) */}
      <div className="absolute inset-0 w-full h-full z-20 pointer-events-none">
        {items.map((item, idx) => {
          const split = formatSplitHeading(item.heading);
          return (
            <div
              key={`arch-heading-${idx}`}
              ref={(el) => {
                headingsRef.current[idx] = el;
              }}
              className="absolute top-[90%] lg:top-[58%] -translate-y-1/2 left-[60%] 3xl:left-[62%] 2xl:left-[59%] lg:left-[55%] opacity-0 flex flex-col items-start select-none will-change-[transform,opacity]"
            >
              <h3 className="font-ramillas text-3xl  lg:text-[7.5rem] uppercase leading-none tracking-tight flex items-baseline whitespace-nowrap">
                <span className="text-white drop-shadow-sm">
                  {split.whitePart}
                </span>
                <span className="text-white lg:text-primary">
                  {split.primaryPart}
                </span>
              </h3>
              {item.tag && (
                <span className="font-jost font-normal text-white lg:text-black text-base sm:text-lg md:text-xl lg:text-2xl mt-2 sm:mt-3 self-end pr-2 tracking-wide capitalize">
                  {item.tag}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Screen 1 Centered Hero Title (Fades out on initial scroll) */}
      <div
        ref={screen1TextRef}
        className="app-container relative z-30 w-full h-full flex flex-col justify-center items-center text-center pointer-events-none"
      >
        <h1 className="font-altesse text-4xl md:text-7xl text-white">
          {hero?.heading?.main || "If it’s rare,"}
        </h1>
        <h2 className="font-ramillas text-3xl md:text-7xl pt-3 uppercase tracking-wider text-white">
          {hero?.heading?.sub || "it’s Raghava"}
        </h2>
      </div>
    </div>
  );
}
