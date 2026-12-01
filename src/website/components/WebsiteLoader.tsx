"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import Image from "next/image";
import { stopLenis, startLenis } from "./SmoothScroll";

export default function WebsiteLoader() {
  const [isCompleted, setIsCompleted] = useState(false);

  const [showScrollPrompt, setShowScrollPrompt] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const splitScreenRef = useRef<HTMLDivElement>(null);
  const topPanelRef = useRef<HTMLDivElement>(null);
  const bottomPanelRef = useRef<HTMLDivElement>(null);
  const scrollPromptRef = useRef<HTMLDivElement>(null);

  const canScrollRef = useRef(false);
  const isTransitioningRef = useRef(false);

  const phrase1 = "If it’s rare,";
  const phrase2 = "it’s Raghava";

  // Triggered when user scrolls after intro has finished
  const startSecondScreenTransition = useCallback(() => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;

    if (scrollPromptRef.current) {
      gsap.to(scrollPromptRef.current, { opacity: 0, duration: 0.2 });
    }

    const transitionTl = gsap.timeline({
      onComplete: () => {
        setIsCompleted(true);
        document.documentElement.dataset.loader = "done";
        if (typeof window !== "undefined") {
          try {
            sessionStorage.setItem("raghava_website_loader_shown", "true");
          } catch {}
          (
            window as unknown as { __isLoaderCompleted?: boolean }
          ).__isLoaderCompleted = true;
          window.dispatchEvent(new CustomEvent("loaderComplete"));
          window.scrollTo(0, 0);
          window.lenisInstance?.scrollTo(0, { immediate: true, force: true });
        }
        startLenis();
        requestAnimationFrame(() => {
          startLenis();
        });
      },
    });

    // 1. Slide out intro to left & slide in split screen from right
    transitionTl.to(introRef.current, {
      xPercent: -100,
      duration: 1.1,
      ease: "power3.inOut",
    });

    transitionTl.to(
      splitScreenRef.current,
      {
        opacity: 1,
        xPercent: 0,
        duration: 1.1,
        ease: "power3.inOut",
      },
      "<",
    );

    // 2. Hide top panel upwards & bottom panel downwards
    transitionTl.to(
      topPanelRef.current,
      {
        clipPath: "polygon(0 0, 100% 0, 100% 0%, 0 0%)",
        duration: 1.2,
        ease: "power3.inOut",
      },
      "+=0.2",
    );

    transitionTl.to(
      bottomPanelRef.current,
      {
        clipPath: "polygon(0 100%, 100% 100%, 100% 100%, 0 100%)",
        duration: 1.2,
        ease: "power3.inOut",
      },
      "<",
    );
  }, []);

  const handleScroll = (e?: React.SyntheticEvent) => {
    e?.stopPropagation();
    if (canScrollRef.current && !isTransitioningRef.current) {
      startSecondScreenTransition();
    }
  };

  useEffect(() => {
    // Check if loader has already run in this session
    try {
      if (sessionStorage.getItem("raghava_website_loader_shown") === "true") {
        document.documentElement.dataset.loader = "done";
        queueMicrotask(() => setIsCompleted(true));

        (
          window as unknown as { __isLoaderCompleted?: boolean }
        ).__isLoaderCompleted = true;

        window.dispatchEvent(new CustomEvent("loaderComplete"));

        startLenis();
        return;
      }
    } catch {}

    // Lock scroll via Lenis for the first visit
    stopLenis();

    const ctx = gsap.context(() => {
      gsap.set(splitScreenRef.current, { xPercent: 100 });
      gsap.set(topPanelRef.current, {
        clipPath: "polygon(0 0, 100% 0, 100% 100%, 0% 100%)",
      });
      gsap.set(bottomPanelRef.current, {
        clipPath: "polygon(0 0, 100% 0, 100% 100%, 0% 100%)",
      });

      const introTl = gsap.timeline({
        defaults: { ease: "power2.out" },
        onComplete: () => {
          canScrollRef.current = true;
          setShowScrollPrompt(true);
        },
      });

      // 1. Logo revealed via clip-path wipe
      introTl.fromTo(
        logoRef.current,
        { clipPath: "polygon(0 0, 0% 0, 1% 100%, 0% 100%)" },
        {
          clipPath: "polygon(0 0, 100% 0, 100% 100%, 0% 100%)",
          duration: 3.2,
          ease: "power1.inOut",
        },
      );

      // 2. Main title coming from the bottom
      introTl.fromTo(
        titleRef.current,
        {
          y: 50,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 1.4,
          ease: "power3.out",
        },
        "-=0.4",
      );

      // 3. Tagline typewriter effect
      introTl.to(
        ".typewriter-char",
        {
          opacity: 1,
          duration: 0.04,
          stagger: 0.045,
          ease: "none",
        },
        "+=0.2",
      );

      // Set Screen 2 opacity to 1 right when the intro animation is about to end
      introTl.to(
        splitScreenRef.current,
        {
          opacity: 1,
          duration: 0.5,
          ease: "power1.out",
        },
        "-=0.4",
      );
    }, containerRef);

    return () => {
      startLenis();
      ctx.revert();
    };
  }, []);

  if (isCompleted) return null;

  return (
    <div
      id="website-loader"
      ref={containerRef}
      onWheel={handleScroll}
      onTouchMove={handleScroll}
      className="fixed inset-0 z-[99999] overflow-hidden select-none"
    >
      {/* Screen 1: Main Intro Logo + Title + Tagline */}
      <div
        ref={introRef}
        className="absolute inset-0 w-full h-full flex flex-col justify-center items-center bg-white z-10"
      >
        <div className="wrapper w-full text-center flex flex-col items-center gap-y-4 mt-8">
          {/* Step 1: Clipped logo reveal */}
          <div
            ref={logoRef}
            className="cliped-logo-img w-full overflow-hidden"
            style={{ clipPath: "polygon(0 0, 0% 0, 1% 100%, 0% 100%)" }}
          >
            <Image
              src="/loader/logo1.svg"
              alt="Raghava Skyline Logo"
              width={1920}
              height={220}
              priority
              unoptimized
              className="w-[102%] h-auto block"
            />
          </div>

          {/* Step 2: Title coming from the bottom */}
          <div className="py-1">
            <h1
              ref={titleRef}
              className="opacity-0 font-ramillas text-4xl  md:text-[44px] uppercase text-primary font-medium tracking-wide"
            >
              Raghava
            </h1>
          </div>

          {/* Step 3: Typewriter effect tagline */}
          <div className="flex-text flex flex-col items-center justify-center gap-y-1 pt-8">
            <p className="font-ramillas text-2xl md:text-3xl uppercase text-primary font-light">
              {phrase1.split("").map((char, index) => (
                <span
                  key={`p1-${index}`}
                  className="typewriter-char opacity-0 inline-block"
                >
                  {char === " " ? "\u00A0" : char}
                </span>
              ))}
            </p>

            <div className="inline-flex items-center">
              <h1 className="font-ramillas text-2xl md:text-3xl uppercase text-primary font-light">
                {phrase2.split("").map((char, index) => (
                  <span
                    key={`p2-${index}`}
                    className="typewriter-char opacity-0 inline-block"
                  >
                    {char === " " ? "\u00A0" : char}
                  </span>
                ))}
              </h1>
            </div>
          </div>
        </div>

        {/* Scroll prompt indicator */}
        {showScrollPrompt && (
          <div
            ref={scrollPromptRef}
            onClick={startSecondScreenTransition}
            className="absolute bottom-10 left-0 right-0 flex justify-center items-center gap-1.5 text-primary/70 hover:text-primary cursor-pointer transition-all duration-300 group select-none"
          >
            <span className="font-jost text-[11px] uppercase tracking-widest font-medium">
              Scroll to enter
            </span>
            <svg
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Screen 2: Two split white divs with 49.5% height entering from the right */}
      <div
        ref={splitScreenRef}
        className="fixed opacity-0 inset-0 w-full h-full flex flex-col justify-between pointer-events-none z-20"
      >
        <div
          ref={topPanelRef}
          className="w-full h-[50%] lg:h-[49.9%] bg-white shadow-2xl"
        />
        <div
          ref={bottomPanelRef}
          className="w-full h-[50%] lg:h-[49.9%] bg-white shadow-2xl"
        />
      </div>
    </div>
  );
}
