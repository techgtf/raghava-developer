"use client";

import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface TestimonialItem {
  quote: string;
  author: string;
  designation?: string;
  videoUrl?: string;
  videoThumbnail?: string;
}

export interface TestimonialCategory {
  id: string;
  name: string;
  textEntries: TestimonialItem[];
  videoEntries?: TestimonialItem[];
}

export interface TestimonialsData {
  backgroundImage: string;
  sidebarImage: string;
  quoteIcon: string;
  videoCircleImage?: string; // decorative circle behind the video frame
  categories: TestimonialCategory[];
}

export interface TestimonialsProps {
  data: TestimonialsData;
}

type Mode = "text" | "video";
type Kind = "slide" | "panel";

const CLIP_FULL = "inset(0% 0% 0% 0% round 20px)";
const CLIP_FROM_RIGHT = "inset(0% 0% 0% 100% round 20px)";
const CLIP_TO_LEFT = "inset(0% 100% 0% 0% round 20px)";

// useLayoutEffect warns during SSR, so fall back to useEffect on the server
const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Testimonials({ data }: TestimonialsProps) {
  // Default to Channel Partners (index 1) to match the provided design
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(1);
  const [activeTab, setActiveTab] = useState<Mode>("text");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  // One persistent GSAP context for the whole component. Everything animated
  // later (via ctx.add) is recorded here and cleaned up on unmount.
  const ctxRef = useRef<gsap.Context | null>(null);

  // Animation bookkeeping
  const introDone = useRef(false);
  const busy = useRef(false);
  const dirRef = useRef(1);
  const kindRef = useRef<Kind>("slide");
  const lastCategory = useRef(1);
  const prevPct = useRef(0);

  const currentCategory =
    data.categories[activeCategoryIndex] || data.categories[0];

  const currentEntries =
    activeTab === "text"
      ? currentCategory?.textEntries || []
      : currentCategory?.videoEntries && currentCategory.videoEntries.length > 0
        ? currentCategory.videoEntries
        : currentCategory?.textEntries || [];

  const totalEntries = currentEntries.length;
  const activeTestimonial = currentEntries[currentIndex] || currentEntries[0];

  const progressPercentage =
    totalEntries > 0 ? ((currentIndex + 1) / totalEntries) * 100 : 0;

  const quoteWords = (activeTestimonial?.quote ?? "")
    .split(/\s+/)
    .filter(Boolean);

  // Latest values for callbacks created once inside the intro timeline
  const modeRef = useRef<Mode>(activeTab);
  const pctRef = useRef(progressPercentage);

  // Keep the refs current from an effect (refs must not be written during
  // render). Declared before the intro effect so it runs first on mount.
  useIsoLayoutEffect(() => {
    modeRef.current = activeTab;
    pctRef.current = progressPercentage;
  }, [activeTab, progressPercentage]);

  /* ------------------------------------------------------------------ */
  /* Timeline builders                                                   */
  /* ------------------------------------------------------------------ */

  const enterTimeline = (mode: Mode, kind: Kind, dir: number) => {
    const q = gsap.utils.selector(sectionRef.current);
    const tl = gsap.timeline();

    if (kind === "panel") {
      tl.fromTo(
        q(".panel-wrap"),
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out" },
        0,
      );
    }

    if (mode === "text") {
      tl.fromTo(
        q(".t-icon"),
        { scale: 0.4, rotate: -20, autoAlpha: 0 },
        {
          scale: 1,
          rotate: 0,
          autoAlpha: 1,
          duration: 1,
          ease: "back.out(1.8)",
        },
        0,
      )
        .fromTo(
          q(".t-word"),
          {
            yPercent: 115 * dir,
            rotate: 4 * dir,
            transformOrigin: "0% 100%",
          },
          {
            yPercent: 0,
            rotate: 0,
            duration: 1.1,
            ease: "expo.out",
            stagger: { amount: 0.55 },
          },
          0.1,
        )
        .fromTo(
          q(".t-author"),
          { autoAlpha: 0, x: 28 * dir },
          { autoAlpha: 1, x: 0, duration: 0.9, ease: "expo.out" },
          0.55,
        );
    } else {
      tl.fromTo(
        q(".v-frame"),
        { clipPath: dir > 0 ? CLIP_FROM_RIGHT : CLIP_TO_LEFT },
        {
          clipPath: CLIP_FULL,
          duration: 1.1,
          ease: "expo.inOut",
          clearProps: "clipPath",
        },
        0,
      )
        .fromTo(
          q(".v-video"),
          { scale: 1.25 },
          { scale: 1, duration: 1.6, ease: "expo.out" },
          0,
        )
        .fromTo(
          q(".v-author"),
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 0.8, ease: "expo.out" },
          0.5,
        );

      // The circle lives outside the frame and persists between slides, so
      // only animate it on the scroll intro (introDone is false then) and on
      // panel changes (tab / category), not on every prev/next click.
      if (!introDone.current || kind === "panel") {
        tl.fromTo(
          q(".v-circle"),
          { autoAlpha: 0, scale: 0.85, transformOrigin: "50% 50%" },
          { autoAlpha: 1, scale: 1, duration: 1.4, ease: "expo.out" },
          0.2,
        );
      }
    }

    return tl;
  };

  const exitTimeline = (mode: Mode, kind: Kind, dir: number) => {
    const q = gsap.utils.selector(sectionRef.current);
    const tl = gsap.timeline();

    if (kind === "panel") {
      return tl.to(q(".panel-wrap"), {
        autoAlpha: 0,
        y: -18,
        duration: 0.35,
        ease: "power2.in",
      });
    }

    if (mode === "text") {
      tl.to(
        q(".t-word"),
        {
          yPercent: -115 * dir,
          duration: 0.45,
          ease: "expo.in",
          stagger: { amount: 0.2 },
        },
        0,
      )
        .to(
          q(".t-icon"),
          { autoAlpha: 0, scale: 0.7, duration: 0.3, ease: "power2.in" },
          0,
        )
        .to(
          q(".t-author"),
          { autoAlpha: 0, x: -20 * dir, duration: 0.3, ease: "power2.in" },
          0,
        );
    } else {
      tl.to(
        q(".v-frame"),
        {
          clipPath: dir > 0 ? CLIP_TO_LEFT : CLIP_FROM_RIGHT,
          duration: 0.55,
          ease: "expo.in",
        },
        0,
      ).to(
        q(".v-author"),
        { autoAlpha: 0, duration: 0.3, ease: "power2.in" },
        0,
      );
    }

    return tl;
  };

  /* ------------------------------------------------------------------ */
  /* 1. Intro sequence — ScrollTrigger, play none none reverse           */
  /* ------------------------------------------------------------------ */

  useIsoLayoutEffect(() => {
    prevPct.current = progressPercentage;

    const ctx = gsap.context(() => {
      if (prefersReduced()) return;

      const q = gsap.utils.selector(sectionRef.current);

      // Puts the current testimonial content in its "before" state so a
      // replay (after scrolling back up) never flashes the finished text.
      const hideContent = () => {
        if (modeRef.current === "text") {
          gsap.set(q(".t-word"), { yPercent: 115 });
          gsap.set(q(".t-icon, .t-author"), { autoAlpha: 0 });
        } else {
          gsap.set(q(".v-frame"), { clipPath: CLIP_FROM_RIGHT });
          gsap.set(q(".v-author"), { autoAlpha: 0 });
          gsap.set(q(".v-circle"), { autoAlpha: 0 });
        }
      };

      const tl = gsap.timeline({
        defaults: { ease: "expo.out" },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
        onStart: () => {
          introDone.current = false;
          busy.current = false;
          hideContent();
        },
        onComplete: () => {
          introDone.current = true;
        },
        onReverseComplete: () => {
          introDone.current = false;
        },
      });

      tl.fromTo(
        ".bg-img",
        { scale: 1.15, autoAlpha: 0 },
        { scale: 1, autoAlpha: 1, duration: 2.2, ease: "power2.out" },
        0,
      )
        .fromTo(
          ".sidebar",
          { clipPath: "inset(0% 100% 0% 0% round 25px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 25px)",
            duration: 1.3,
            ease: "expo.inOut",
            clearProps: "clipPath",
          },
          0.1,
        )
        .from(
          ".cat-item",
          { autoAlpha: 0, y: 26, duration: 1, stagger: 0.09 },
          0.65,
        )
        .from(
          ".bird-img",
          {
            yPercent: 40,
            autoAlpha: 0,
            rotate: -5,
            transformOrigin: "50% 100%",
            duration: 1.5,
            ease: "back.out(1.3)",
          },
          0.8,
        )
        .from(
          ".tab-item",
          { autoAlpha: 0, y: -14, duration: 0.9, stagger: 0.1 },
          0.7,
        )
        .from(".panel-wrap", { autoAlpha: 0, scale: 0.97, duration: 1.3 }, 0.85)
        // Content is built at play time so it always targets the nodes that
        // are on screen now, even if the user switched tab/category earlier.
        .call(
          () => {
            if (tl.reversed()) return;
            ctxRef.current?.add(() => {
              enterTimeline(modeRef.current, "slide", 1);
            });
          },
          undefined,
          1.15,
        )
        .from(
          ".ctrl-item",
          { autoAlpha: 0, y: 18, duration: 0.9, stagger: 0.08 },
          1.3,
        )
        .call(
          () => {
            if (tl.reversed()) return;
            ctxRef.current?.add(() => {
              gsap.fromTo(
                q(".ctrl-fill"),
                { width: "0%" },
                {
                  width: `${pctRef.current}%`,
                  duration: 1.4,
                  ease: "power3.inOut",
                },
              );
            });
          },
          undefined,
          1.5,
        );
    }, sectionRef);

    ctxRef.current = ctx;

    return () => {
      ctx.revert(); // also kills the ScrollTrigger
      ctxRef.current = null;
      introDone.current = false;
      busy.current = false;
    };
  }, []);

  /* ------------------------------------------------------------------ */
  /* 2. Enter animation whenever the visible testimonial changes         */
  /* ------------------------------------------------------------------ */

  useIsoLayoutEffect(() => {
    const from = prevPct.current;
    prevPct.current = progressPercentage;

    const ctx = ctxRef.current;
    if (prefersReduced() || !introDone.current || !ctx) {
      busy.current = false;
      return;
    }

    ctx.add(() => {
      const dir = dirRef.current;
      const kind = kindRef.current;
      const q = gsap.utils.selector(sectionRef.current);

      enterTimeline(activeTab, kind, dir).eventCallback("onComplete", () => {
        busy.current = false;
      });

      gsap.fromTo(
        q(".ctrl-fill"),
        { width: `${from}%` },
        {
          width: `${progressPercentage}%`,
          duration: 0.9,
          ease: "power3.inOut",
          overwrite: true,
        },
      );

      gsap.fromTo(
        q(".counter-cur"),
        { yPercent: 100 * dir, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.7, ease: "expo.out" },
      );

      if (lastCategory.current !== activeCategoryIndex) {
        lastCategory.current = activeCategoryIndex;
        gsap.fromTo(
          q(".cat-dot"),
          { scale: 0 },
          { scale: 1, duration: 0.7, ease: "back.out(3)" },
        );
        gsap.fromTo(
          q(".bird-img"),
          { rotate: -5, transformOrigin: "50% 100%" },
          { rotate: 0, duration: 1.3, ease: "elastic.out(1, 0.35)" },
        );
      }
    });
  }, [activeCategoryIndex, activeTab, currentIndex]);

  /* ------------------------------------------------------------------ */
  /* 3. Video play overlay                                               */
  /* ------------------------------------------------------------------ */

  useIsoLayoutEffect(() => {
    if (activeTab !== "video") return;
    if (!sectionRef.current?.querySelector(".v-overlay")) return;

    if (prefersReduced()) {
      gsap.set(".v-overlay", { autoAlpha: isPlaying ? 0 : 1 });
      return;
    }

    ctxRef.current?.add(() => {
      if (isPlaying) {
        gsap.to(".v-play-wrap", {
          scale: 1.35,
          duration: 0.5,
          ease: "power3.out",
        });
        gsap.to(".v-overlay", {
          autoAlpha: 0,
          duration: 0.5,
          ease: "power2.out",
        });
      } else {
        gsap.fromTo(
          ".v-play-wrap",
          { scale: 0.7 },
          { scale: 1, duration: 0.7, ease: "back.out(2)" },
        );
        gsap.to(".v-overlay", { autoAlpha: 1, duration: 0.4 });
      }
    });
  }, [isPlaying, activeTab]);

  /* ------------------------------------------------------------------ */
  /* Handlers                                                            */
  /* ------------------------------------------------------------------ */

  // Plays the exit animation, then commits the state change. The enter
  // animation is picked up by the dependency-driven layout effect above.
  const transitionTo = (change: () => void, kind: Kind, dir: number) => {
    if (busy.current) return;

    const ctx = ctxRef.current;
    if (prefersReduced() || !introDone.current || !ctx) {
      change();
      return;
    }

    busy.current = true;
    kindRef.current = kind;
    dirRef.current = dir;

    ctx.add(() => {
      exitTimeline(activeTab, kind, dir).eventCallback("onComplete", change);
    });
  };

  const handleCategoryChange = (index: number) => {
    if (index === activeCategoryIndex) return;
    transitionTo(
      () => {
        setActiveCategoryIndex(index);
        setCurrentIndex(0);
        setIsPlaying(false);
      },
      "panel",
      1,
    );
  };

  const handleTabChange = (tab: Mode) => {
    if (tab === activeTab) return;
    transitionTo(
      () => {
        setActiveTab(tab);
        setCurrentIndex(0);
        setIsPlaying(false);
      },
      "panel",
      1,
    );
  };

  const handlePrev = () => {
    if (totalEntries <= 1) return;
    transitionTo(
      () => {
        setIsPlaying(false);
        setCurrentIndex((prev) => (prev === 0 ? totalEntries - 1 : prev - 1));
      },
      "slide",
      -1,
    );
  };

  const handleNext = () => {
    if (totalEntries <= 1) return;
    transitionTo(
      () => {
        setIsPlaying(false);
        setCurrentIndex((prev) => (prev === totalEntries - 1 ? 0 : prev + 1));
      },
      "slide",
      1,
    );
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => setIsPlaying(false));
      setIsPlaying(true);
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full py-8 sm:py-10 lg:py-20 flex items-center justify-center overflow-hidden select-none"
    >
      {/* Background Vintage Paper Texture */}
      <Image
        src={data.backgroundImage}
        alt="Testimonials background"
        fill
        priority
        className="bg-img object-cover -z-10 pointer-events-none select-none"
      />

      <div className="app-container w-full h-full flex flex-col justify-center relative z-10">
        <div className="flex flex-col lg:flex-row items-stretch gap-6 lg:gap-8 xl:gap-14 h-auto lg:h-[76vh] lg:min-h-[620px] lg:max-h-[620px]">
          {/* ================= LEFT SIDEBAR CARD ================= */}
          <div className="sidebar w-full lg:w-[260px] xl:w-[285px] shrink-0 bg-primary rounded-[25px] p-1.5 sm:p-7 xl:p-8 flex flex-col justify-between pb-1.5! sm:pb-7! lg:pb-0! h-auto lg:h-full relative overflow-hidden">
            {/* Category List */}
            <div className="flex flex-row flex-nowrap gap-1 lg:flex-col lg:flex-nowrap lg:gap-0 lg:space-y-6 z-10 lg:pt-1">
              {data.categories.map((category, idx) => {
                const isActive = idx === activeCategoryIndex;
                const entriesCount =
                  activeTab === "text"
                    ? category.textEntries.length
                    : (category.videoEntries?.length ??
                      category.textEntries.length);

                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => handleCategoryChange(idx)}
                    className={`cat-item flex-1 lg:flex-none text-center lg:text-left whitespace-nowrap group cursor-pointer focus:outline-none transition-colors duration-200 rounded-full px-2 py-2.5 lg:rounded-none lg:p-0 lg:bg-transparent ${
                      isActive ? "bg-secondary" : ""
                    }`}
                  >
                    <div className="flex items-center justify-center lg:justify-start">
                      <span
                        className={`font-ramillas font-light leading-normal transition-all duration-200 ${
                          isActive
                            ? "text-primary lg:text-secondary text-sm lg:text-[26px] tracking-[-0.3px] lg:tracking-[-1.09px]"
                            : "text-sm lg:text-xl tracking-[-0.3px] lg:tracking-[-0.82px] text-[#F9F4EE] group-hover:text-secondary"
                        }`}
                      >
                        {category.name}
                      </span>
                      {isActive && (
                        <span className="cat-dot w-1.25 h-1.25 rounded-full bg-secondary ml-4 hidden lg:inline-block shrink-0" />
                      )}
                    </div>
                    <span className="hidden lg:block font-jost text-[11px] leading-normal lg:leading-4 tracking-[0.5px] uppercase text-[#F9F4EE] mt-1 font-normal">
                      {entriesCount} ENTRIES
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bird Character Illustration */}
            <div className="relative w-full hidden lg:flex justify-start items-end mt-auto pt-4 pointer-events-none">
              <Image
                src={data.sidebarImage}
                alt="Bird character"
                width={225}
                height={366}
                priority
                className="bird-img w-auto min-w-[300px] h-36 sm:h-48 md:h-56 lg:h-[280px] xl:h-[366px] -translate-x-15 object-contain"
              />
            </div>
          </div>

          {/* ================= RIGHT MAIN AREA ================= */}
          <div className="flex-1 flex flex-col justify-between h-auto lg:h-full gap-3 lg:gap-0">
            {/* Top Navigation Tabs */}
            <div className="flex w-full items-center gap-0 lg:gap-8 pt-0.5 lg:pl-1 shrink-0">
              {/* Text Testimonials Tab */}
              <button
                type="button"
                onClick={() => handleTabChange("text")}
                className={`tab-item flex-1 lg:flex-none justify-center lg:justify-start inline-flex items-center gap-2 sm:gap-4 text-[11px] sm:text-xs uppercase tracking-[0.5px] sm:tracking-[0.7px] font-medium transition-colors cursor-pointer whitespace-nowrap border-b-2 pb-3 lg:border-0 lg:pb-0 ${
                  activeTab === "text"
                    ? "text-primary border-primary"
                    : "text-secondary border-secondary/30 hover:text-primary"
                }`}
              >
                {/* 3-bar text align icon */}
                <svg
                  width="18"
                  height="14"
                  viewBox="0 0 18 14"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="shrink-0"
                >
                  <path
                    d="M1 1.5H17M1 7H11M1 12.5H15"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                <span>TEXT TESTIMONIALS</span>
              </button>

              {/* Video Testimonials Tab */}
              <button
                type="button"
                onClick={() => handleTabChange("video")}
                className={`tab-item flex-1 lg:flex-none justify-center lg:justify-start inline-flex items-center gap-2 sm:gap-4 text-[11px] sm:text-xs uppercase tracking-[0.5px] sm:tracking-[0.7px] font-medium transition-colors cursor-pointer whitespace-nowrap border-b-2 pb-3 lg:border-0 lg:pb-0 ${
                  activeTab === "video"
                    ? "text-primary border-primary"
                    : "text-secondary border-secondary/30 hover:text-primary"
                }`}
              >
                {/* Video play rectangle icon */}
                <svg
                  width="18"
                  height="15"
                  viewBox="0 0 18 15"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="shrink-0"
                >
                  <rect
                    x="0.75"
                    y="0.75"
                    width="16.5"
                    height="13.5"
                    rx="2.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path d="M7.5 4.5L12 7.5L7.5 10.5V4.5Z" fill="currentColor" />
                </svg>
                <span>VIDEO TESTIMONIALS</span>
              </button>
            </div>

            {/* Stable wrapper: the same node survives tab switches, so the
                scroll intro and panel transitions always have a valid target */}
            <div className="panel-wrap flex-1 flex flex-col min-h-0">
              {/* Testimonials Display Content */}
              {activeTab === "text" ? (
                /* ================= TEXT MODE ================= */
                <div className="relative flex-1 my-4 sm:my-8 min-h-[380px] sm:min-h-[440px] lg:min-h-0 rounded-[20px] flex flex-col items-center justify-center px-5 py-8 sm:px-12 sm:py-10 lg:px-16 lg:py-12 text-center overflow-hidden md:mr-8!">
                  {/* Exact Gradient Border overlay */}
                  {/* SVG stroke: stays a crisp 1px at any size, and the
                      bounding-box gradient stretches with the card like Figma */}
                  <svg
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id="testimonial-border-gradient"
                        gradientUnits="objectBoundingBox"
                        x1="-0.096"
                        y1="0.32"
                        x2="1.096"
                        y2="0.68"
                      >
                        <stop offset="0" stopColor="#DE8C00" />
                        <stop offset="0.208" stopColor="#EE990A" stopOpacity="0.1" />
                        <stop offset="0.5757" stopColor="#FFA814" stopOpacity="0" />
                        <stop offset="0.8363" stopColor="#EE9909" stopOpacity="0.1" />
                        <stop offset="1" stopColor="#DE8C00" />
                      </linearGradient>
                    </defs>
                    <rect
                      x="0.5"
                      y="0.5"
                      style={{
                        width: "calc(100% - 1px)",
                        height: "calc(100% - 1px)",
                      }}
                      rx="19.5"
                      fill="none"
                      stroke="url(#testimonial-border-gradient)"
                      strokeWidth="1"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>

                  <div
                    key={`${activeCategoryIndex}-${currentIndex}-text`}
                    className="relative z-10 flex flex-col items-center justify-center max-w-2xl lg:max-w-3xl"
                  >
                    {/* Quote Icon above the text */}
                    <div className="t-icon relative w-16 h-16 sm:w-26 sm:h-26 mb-4 sm:mb-6 flex items-center justify-center">
                      <Image
                        src={data.quoteIcon}
                        alt="Quote icon"
                        width={104}
                        height={104}
                        priority
                        className="w-auto h-16 sm:h-26 object-contain select-none pointer-events-none"
                      />
                    </div>

                    {/* Main Quote Text — split per word so each can rise out of a mask */}
                    <blockquote className="font-ramillas italic font-normal text-2xl sm:text-3xl lg:text-[34px] xl:text-[36px] leading-normal lg:leading-14 text-black tracking-[-0.5px] text-pretty">
                      {quoteWords.map((word, i) => (
                        <React.Fragment key={i}>
                          <span className="inline-block overflow-hidden align-top px-[0.08em] -mx-[0.08em]">
                            <span className="t-word inline-block will-change-transform">
                              {word}
                            </span>
                          </span>{" "}
                        </React.Fragment>
                      ))}
                    </blockquote>

                    {/* Author Attribution */}
                    <div className="t-author mt-6 sm:mt-7 flex items-center justify-center gap-2">
                      <span className="font-sans text-base leading-normal lg:leading-5.5 text-[#A1885D] font-normal">
                        - {activeTestimonial?.author}
                      </span>
                      {activeTestimonial?.designation && (
                        <span className="font-sans text-base leading-normal lg:leading-5.5 text-[#A1885D] font-normal">
                          ({activeTestimonial.designation})
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* ================= VIDEO MODE ================= */
                <div className="relative flex-1 flex flex-col justify-between my-4 sm:my-8 min-h-0 md:mr-8">
                  {/* Decorative circle behind the video (passed from page.tsx) */}
                  {data.videoCircleImage && (
                    <Image
                      src={data.videoCircleImage}
                      alt=""
                      aria-hidden
                      width={316}
                      height={284}
                      className="v-circle hidden lg:block absolute -top-[120px] -right-[115px] w-[316px] h-auto pointer-events-none select-none"
                    />
                  )}

                  {/* Video Container Frame */}
                  <div
                    className="v-frame relative isolate transform-gpu flex-none aspect-video lg:aspect-auto lg:flex-1 w-full rounded-[20px] overflow-hidden group cursor-pointer bg-black/10"
                    onClick={togglePlay}
                  >
                    <video
                      key={`${activeCategoryIndex}-${currentIndex}-video-element`}
                      ref={videoRef}
                      src={
                        activeTestimonial?.videoUrl || "/testimonials/hero.mp4"
                      }
                      poster={activeTestimonial?.videoThumbnail}
                      playsInline
                      loop
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      className="v-video absolute inset-0 w-full h-full object-cover rounded-[20px] will-change-transform"
                    />

                    {/* Center Play Button Overlay (faded by GSAP) */}
                    <div className="v-overlay absolute inset-0 flex items-center justify-center rounded-[20px] bg-black/15 pointer-events-none">
                      <div className="v-play-wrap">
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-white flex items-center justify-center text-white shadow-2xl transition-transform duration-300 group-hover:scale-110">
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="ml-1"
                          >
                            <polygon points="5 3 19 12 5 21 5 3" />
                          </svg>
                        </div>
                      </div>
                    </div>

                    {/* Gradient border around the video */}
                    <div
                      className="absolute inset-0 rounded-[20px] pointer-events-none p-1 z-10"
                      style={{
                        background:
                          "linear-gradient(107.64deg, #FFA814 0.39%, rgba(255, 181, 54, 0) 98.44%)",
                        WebkitMask:
                          "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                        WebkitMaskComposite: "xor",
                        maskComposite: "exclude",
                      }}
                    />
                  </div>

                  {/* Author Attribution Below the Video Card */}
                  <div className="v-author text-center pt-5 sm:pt-8 shrink-0">
                    <span className="font-sans text-base leading-normal lg:leading-5.5 text-[#A1885D] font-normal">
                      - {activeTestimonial?.author}
                    </span>
                    {activeTestimonial?.designation && (
                      <span className="font-sans text-base leading-normal lg:leading-5.5 text-[#A1885D] font-normal ml-2">
                        ({activeTestimonial.designation})
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* ================= BOTTOM SLIDER CONTROLS ================= */}
            <div className="flex items-center justify-between gap-3 sm:gap-6 w-full pt-3 lg:pt-1 shrink-0">
              {/* Prev Button */}
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous testimonial"
                className="ctrl-item w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-secondary flex items-center justify-center text-primary hover:bg-[#DE8C00]/15 transition-colors cursor-pointer shrink-0 active:scale-95"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>

              {/* Progress Bar Track (1px) with 3px fill */}
              <div className="ctrl-item relative flex-1 h-px bg-[#A1885D]">
                <div
                  className="ctrl-fill absolute left-0 top-1/2 -translate-y-1/2 h-0.75 bg-[#A1885D] rounded-full"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>

              {/* Counter Display (e.g. 1/6) */}
              <span className="ctrl-item font-jost leading-normal lg:leading-5.5 text-base text-[#252824] font-normal select-none px-1 whitespace-nowrap">
                <span className="inline-flex overflow-hidden align-bottom">
                  <span className="counter-cur inline-block">
                    {totalEntries > 0 ? currentIndex + 1 : 0}
                  </span>
                </span>
                {`/${totalEntries}`}
              </span>

              {/* Next Button */}
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next testimonial"
                className="ctrl-item w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-secondary flex items-center justify-center text-primary hover:bg-[#DE8C00]/15 transition-colors cursor-pointer shrink-0 active:scale-95"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
