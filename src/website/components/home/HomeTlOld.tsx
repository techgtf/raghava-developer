"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger, registerGSAP } from "@/website/utils/gsap";

export interface HomeTlItem {
  files?: {
    desktop?: string;
    mobile?: string;
  };
  watermark?: string;
  alt?: string;
  tagLine?: string;
  topLine?: string;
  heading?: string;
}

export interface HomeTlProps {
  className?: string;
  data?: HomeTlItem[];
}

export default function HomeTl({ data = [], className = "" }: HomeTlProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const topTagLinesRef = useRef<(HTMLSpanElement | null)[]>([]);
  const bottomTextsRef = useRef<(HTMLDivElement | null)[]>([]);
  const counterRef = useRef<HTMLSpanElement>(null);

  const items = data.length > 0 ? data : [];

  useEffect(() => {
    registerGSAP();
    if (!containerRef.current || !trackRef.current || items.length === 0)
      return;

    const ctx = gsap.context(() => {
      const total = items.length;
      const scrollDistance = Math.max(180, total * 80);

      const HOLD_DURATION = 0.5;
      const TRANSITION_DURATION = 1.0;
      const totalTimelineDuration =
        (total - 1) * (HOLD_DURATION + TRANSITION_DURATION) + HOLD_DURATION;

      // Set initial positions: slide 0 centered and visible, rest staged slightly below with opacity 0
      items.forEach((_, i) => {
        if (i === 0) {
          if (topTagLinesRef.current[0])
            gsap.set(topTagLinesRef.current[0], { y: 0, opacity: 1 });
          if (bottomTextsRef.current[0])
            gsap.set(bottomTextsRef.current[0], { y: 0, opacity: 1 });
        } else {
          if (topTagLinesRef.current[i])
            gsap.set(topTagLinesRef.current[i], { y: 20, opacity: 0 });
          if (bottomTextsRef.current[i])
            gsap.set(bottomTextsRef.current[i], { y: 20, opacity: 0 });
        }
      });

      // Smooth entrance reveal
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (!prefersReducedMotion && containerRef.current) {
        gsap.fromTo(
          containerRef.current,
          {
            opacity: 0,
            clipPath: "inset(50% 0 0 0)",
          },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 90%",
              end: "top top",
              scrub: 0.5,
              onLeave: () => {
                if (containerRef.current) {
                  containerRef.current.style.clipPath = "none";
                }
              },
              onEnterBack: () => {
                if (containerRef.current) {
                  containerRef.current.style.clipPath = "inset(0% 0% 0% 0%)";
                }
              },
            },
          },
        );
      }

      let lastIndex = -1;

      const tl = gsap.timeline({
        paused: true,
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: `+=${scrollDistance}%`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const currentTime = self.progress * totalTimelineDuration;
            let activeIndex = 0;
            for (let i = 0; i < total; i++) {
              const switchTime =
                i === 0
                  ? 0
                  : (i - 1) * (HOLD_DURATION + TRANSITION_DURATION) +
                    HOLD_DURATION +
                    TRANSITION_DURATION * 0.5;
              if (currentTime >= switchTime) {
                activeIndex = i;
              }
            }

            if (lastIndex !== activeIndex) {
              lastIndex = activeIndex;
              if (counterRef.current) {
                counterRef.current.textContent = `0${activeIndex + 1}`;
              }
            }
          },
        },
      });

      // Sequential transitions across slides
      for (let i = 1; i < total; i++) {
        const t =
          (i - 1) * (HOLD_DURATION + TRANSITION_DURATION) + HOLD_DURATION;

        const prevTopTagLine = topTagLinesRef.current[i - 1];
        const prevBottomText = bottomTextsRef.current[i - 1];
        const nextTopTagLine = topTagLinesRef.current[i];
        const nextBottomText = bottomTextsRef.current[i];

        // 1. Horizontal track slides seamlessly with zero gaps
        const targetTrackX = -(100 / total) * i;
        tl.to(
          trackRef.current,
          {
            xPercent: targetTrackX,
            duration: TRANSITION_DURATION,
            ease: "power1.inOut",
            force3D: true,
          },
          t,
        );

        // 2. Previous text fades up and out cleanly in the first half of the transition
        if (prevTopTagLine) {
          tl.to(
            prevTopTagLine,
            {
              y: -20,
              opacity: 0,
              duration: TRANSITION_DURATION * 0.4,
              ease: "power1.in",
              force3D: true,
            },
            t,
          );
        }
        if (prevBottomText) {
          tl.to(
            prevBottomText,
            {
              y: -20,
              opacity: 0,
              duration: TRANSITION_DURATION * 0.4,
              ease: "power1.in",
              force3D: true,
            },
            t,
          );
        }

        // 3. Next text glides up and fades in cleanly, fully settling BEFORE slide completes
        // Reaches y: 0 and opacity: 1, ensuring heading AND tagline are 100% visible throughout the slide hold
        if (nextTopTagLine) {
          tl.fromTo(
            nextTopTagLine,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: TRANSITION_DURATION * 0.5,
              ease: "power1.out",
              force3D: true,
              immediateRender: false,
            },
            t + TRANSITION_DURATION * 0.35,
          );
        }
        if (nextBottomText) {
          tl.fromTo(
            nextBottomText,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: TRANSITION_DURATION * 0.5,
              ease: "power1.out",
              force3D: true,
              immediateRender: false,
            },
            t + TRANSITION_DURATION * 0.35,
          );
        }
      }
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [items]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-screen overflow-hidden bg-[#0d1f1c] ${className}`}
    >
      {/* Horizontal Carousel Track - Seamless 0px gap between slides */}
      <div
        ref={trackRef}
        className="flex flex-row h-full will-change-transform"
        style={{ width: `${items.length * 100}vw` }}
      >
        {items.map((item, idx) => {
          const imgSrc =
            item.files?.desktop || item.files?.mobile || "/home/tl/tl1.png";

          return (
            <div
              key={`tl-slide-${idx}`}
              className="relative w-screen h-screen flex-shrink-0 overflow-hidden"
            >
              <Image
                src={imgSrc}
                alt={item.alt || `Timeline slide ${idx + 1}`}
                fill
                priority={idx === 0}
                sizes="100vw"
                className="object-cover object-top"
              />
            </div>
          );
        })}
      </div>

      {/* Subtle bottom gradient for readability across all slides */}
      <div className="absolute inset-x-0 bottom-0 h-80 sm:h-96 bg-gradient-to-t from-black/90 via-black/50 to-transparent pointer-events-none z-10" />

      {/* Top Left TagLine Fixed Viewport */}
      <div className="absolute top-8 left-8 lg:top-16 lg:left-16 z-30 pointer-events-none h-6 sm:h-7 overflow-hidden">
        <div className="relative w-72 h-full">
          {items.map((item, idx) => (
            <span
              key={`tl-top-${idx}`}
              ref={(el) => {
                topTagLinesRef.current[idx] = el;
              }}
              className="absolute inset-0 flex items-center font-ramillas text-xs sm:text-sm  uppercase text-white/80 font-medium will-change-transform"
            >
              {item.topLine ?? ""}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom Quote & Tagline: positioned comfortably above the bottom edge with ample mask height */}
      <div className="absolute bottom-10 sm:bottom-14 lg:bottom-20 left-0 right-0 flex justify-center px-4 sm:px-8 lg:px-12 pointer-events-none z-30">
        <div className="relative w-full max-w-5xl h-44 sm:h-48 lg:h-52 overflow-hidden flex items-center justify-center">
          {items.map((item, idx) => (
            <div
              key={`tl-bottom-${idx}`}
              ref={(el) => {
                bottomTextsRef.current[idx] = el;
              }}
              className="absolute inset-0 flex flex-col items-center justify-center text-center will-change-transform px-4"
            >
              <h2 className="font-ramillas italic text-lg sm:text-2xl md:text-3xl lg:text-[2.1rem] text-white font-normal drop-shadow-md leading-relaxed mb-2.5 sm:mb-3.5">
                {item.heading}
              </h2>
              <div className="flex items-center justify-center gap-3 font-jost text-[10px] sm:text-xs tracking-[0.28em] text-secondary uppercase font-medium">
                <span>{item.tagLine || ""}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Slide Counter (Top Right) */}
      <div className="absolute lg:hidden top-8 right-8 sm:top-12 sm:right-12 lg:top-16 lg:right-16 z-30 pointer-events-none flex items-center gap-1 font-jost text-xs sm:text-sm tracking-[0.2em] text-white/60">
        <span ref={counterRef} className="text-white font-medium">
          01
        </span>
        <span>/</span>
        <span>{items.length < 10 ? `0${items.length}` : items.length}</span>
      </div>
    </div>
  );
}
