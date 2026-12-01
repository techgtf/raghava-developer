"use client";

import React, { useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger } from "@/website/utils/gsap";

export interface CareerAnimalItem {
  title: string;
  description: string;
  image: string;
  alt?: string;
}

export interface CareerAnimalsProps {
  items?: CareerAnimalItem[];
  data?: CareerAnimalItem[];
  className?: string;
}

// Alternating backgrounds across columns / cards
const BG_EVEN =
  "linear-gradient(0deg, #183C35, #183C35), linear-gradient(270deg, rgba(24, 60, 53, 0.2) 57.78%, rgba(41, 94, 84, 0.2) 100%)";
const BG_ODD = "linear-gradient(270deg, #13332D 64.44%, #10302A 100%)";

export default function CareerAnimals({
  items: itemsProp,
  data,
  className = "",
}: CareerAnimalsProps) {
  const items = useMemo(() => data || itemsProp || [], [data, itemsProp]);
  const containerRef = useRef<HTMLElement>(null);

  // Desktop refs
  const animalRefs = useRef<(HTMLDivElement | null)[]>([]);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Mobile refs
  const mobileCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileTextRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileAnimalRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Coalesce image-load refreshes into one, run only once scrolling has settled.
  // Refreshing pins mid-scroll (esp. Safari) makes the page jump / flicker.
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scheduleRefresh = () => {
    if (refreshTimer.current) clearTimeout(refreshTimer.current);
    refreshTimer.current = setTimeout(() => {
      refreshTimer.current = null;
      ScrollTrigger.refresh(true);
    }, 300);
  };
  useEffect(() => () => {
    if (refreshTimer.current) clearTimeout(refreshTimer.current);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // ================= DESKTOP ANIMATION (Pinned 4-column reveal) =================
      mm.add("(min-width: 1024px)", () => {
        // Initial entrance of Card 0's text on approaching section
        if (textRefs.current[0]) {
          gsap.fromTo(
            textRefs.current[0],
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: "power2.out",
              scrollTrigger: {
                trigger: container,
                start: "top 80%",
                toggleActions: "play none none reverse",
              },
            },
          );
        }

        // Pinned timeline scrubbing reveal of subsequent cards
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: "+=2400",
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });

        const stepDuration = 1;

        // Card 1 (Bird)
        if (animalRefs.current[1] && textRefs.current[1]) {
          tl.to(
            animalRefs.current[1],
            { opacity: 1, duration: stepDuration, ease: "power1.inOut" },
            0.2,
          ).fromTo(
            textRefs.current[1],
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" },
            0.35,
          );
        }

        // Card 2 (Horse)
        if (animalRefs.current[2] && textRefs.current[2]) {
          tl.to(
            animalRefs.current[2],
            { opacity: 1, duration: stepDuration, ease: "power1.inOut" },
            1.4,
          ).fromTo(
            textRefs.current[2],
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" },
            1.55,
          );
        }

        // Card 3 (Elephant)
        if (animalRefs.current[3] && textRefs.current[3]) {
          tl.to(
            animalRefs.current[3],
            { opacity: 1, duration: stepDuration, ease: "power1.inOut" },
            2.6,
          ).fromTo(
            textRefs.current[3],
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" },
            2.75,
          );
        }

        // Final hold so user can view all 4 cards together before unpinning
        tl.to({}, { duration: 0.5 });
      });

      // ================= MOBILE ANIMATION (Pinned with Clip-Path Reveal) =================
      mm.add("(max-width: 1023px)", () => {
        const mobTl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: "+=2400",
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });

        const stepDuration = 1;

        // Reveal Mobile Card 1 (Bird) via clip-path
        if (mobileCardRefs.current[1]) {
          mobTl.fromTo(
            mobileCardRefs.current[1],
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: stepDuration,
              ease: "none",
            },
            0.2,
          );

          if (mobileTextRefs.current[1]) {
            mobTl.fromTo(
              mobileTextRefs.current[1],
              { y: 24, opacity: 0 },
              { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" },
              0.35,
            );
          }
        }

        // Reveal Mobile Card 2 (Horse) via clip-path
        if (mobileCardRefs.current[2]) {
          mobTl.fromTo(
            mobileCardRefs.current[2],
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: stepDuration,
              ease: "none",
            },
            1.4,
          );

          if (mobileTextRefs.current[2]) {
            mobTl.fromTo(
              mobileTextRefs.current[2],
              { y: 24, opacity: 0 },
              { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" },
              1.55,
            );
          }
        }

        // Reveal Mobile Card 3 (Elephant) via clip-path
        if (mobileCardRefs.current[3]) {
          mobTl.fromTo(
            mobileCardRefs.current[3],
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: stepDuration,
              ease: "none",
            },
            2.6,
          );

          if (mobileTextRefs.current[3]) {
            mobTl.fromTo(
              mobileTextRefs.current[3],
              { y: 24, opacity: 0 },
              { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" },
              2.75,
            );
          }
        }

        // Final hold on last mobile card before unpinning
        mobTl.to({}, { duration: 0.5 });
      });
    }, container);

    return () => {
      ctx.revert();
    };
  }, [items]);

  return (
    <section
      ref={containerRef}
      className={`relative w-full bg-[#10302A] text-white overflow-hidden select-none ${className}`}
    >
      {/* ================= DESKTOP LAYOUT (4 Columns Side-by-Side) ================= */}
      <div className="hidden lg:flex w-full h-screen relative">
        {items.map((item, index) => {
          const isFirst = index === 0;
          const bgGradient = index % 2 === 0 ? BG_EVEN : BG_ODD;

          return (
            <div
              key={index}
              className="relative flex-1 h-full overflow-hidden flex flex-col justify-between"
              style={{ background: bgGradient }}
            >
              {/* Centered Text Content (Heading & Subtitle) */}
              <div
                ref={(el) => {
                  textRefs.current[index] = el;
                }}
                className="relative z-20 pt-16 xl:pt-24 2xl:pt-28 px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center justify-center will-change-transform"
                style={{
                  opacity: isFirst ? 1 : 0,
                  transform: isFirst ? "translateY(0)" : "translateY(24px)",
                }}
              >
                <h3 className="font-jost text-3xl lg:text-[38px] xl:text-[44px] 2xl:text-[58px] font-medium text-secondary uppercase mb-3 text-center">
                  {item.title}
                </h3>
                <p className="font-jost text-xs sm:text-sm lg:text-[14px] text-white font-light max-w-[280px] text-center">
                  {item.description}
                </p>
              </div>

              {/* Animal Image (Anchored to bottom, reveals from opacity 0.2 to 1) */}
              <div
                ref={(el) => {
                  animalRefs.current[index] = el;
                }}
                className="absolute bottom-0 inset-x-0 flex items-end justify-center pointer-events-none z-10 will-change-transform"
                style={{
                  opacity: isFirst ? 1 : 0.2,
                }}
              >
                <Image
                  src={item.image}
                  alt={item.alt || item.title}
                  width={1024}
                  height={1536}
                  priority={isFirst}
                  onLoad={scheduleRefresh}
                  // Cheetah (0) & Elephant (3) artwork has empty space at the
                  // bottom, so nudge them down to sit flush with the edge.
                  className={`w-auto h-[52vh] xl:h-[62vh] 2xl:h-[66vh] max-h-[660px] object-contain object-bottom select-none ${
                    index === 0 || index === 3 ? "translate-y-3" : ""
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* ================= MOBILE / TABLET LAYOUT (Pinned Fullscreen Stack with Clip-Path Reveal) ================= */}
      <div className="flex lg:hidden w-full h-screen relative overflow-hidden">
        {items.map((item, index) => {
          const isFirst = index === 0;
          const bgGradient = index % 2 === 0 ? BG_EVEN : BG_ODD;

          return (
            <div
              key={`mob-${index}`}
              ref={(el) => {
                mobileCardRefs.current[index] = el;
              }}
              className="absolute inset-0 w-full h-full overflow-hidden flex flex-col justify-between will-change-transform"
              style={{
                background: bgGradient,
                zIndex: index + 1,
                clipPath: isFirst
                  ? "inset(0% 0% 0% 0%)"
                  : "inset(100% 0% 0% 0%)",
              }}
            >
              {/* Centered Text Content (No numbers) */}
              <div
                ref={(el) => {
                  mobileTextRefs.current[index] = el;
                }}
                className="relative z-20 pt-[40%] md:pt-[14vh] px-6 sm:px-10 text-center flex flex-col items-center justify-center will-change-transform"
                style={{
                  opacity: isFirst ? 1 : 0,
                  transform: isFirst ? "translateY(0)" : "translateY(24px)",
                }}
              >
                <h3 className="font-jost text-5xl font-medium text-secondary uppercase mb-3 text-center">
                  {item.title}
                </h3>
                <p className="font-jost text-sm md:text-[15px] text-white font-light max-w-[320px] md:max-w-[380px] text-center">
                  {item.description}
                </p>
              </div>

              {/* Animal Image (Anchored to bottom) */}
              <div
                ref={(el) => {
                  mobileAnimalRefs.current[index] = el;
                }}
                className="absolute bottom-0 inset-x-0 flex items-end justify-center pointer-events-none z-10 will-change-transform"
              >
                <Image
                  src={item.image}
                  alt={item.alt || item.title}
                  width={1024}
                  height={1536}
                  priority={isFirst}
                  onLoad={scheduleRefresh}
                  // Same bottom nudge for Cheetah (0) & Elephant (3) as desktop.
                  className={`w-auto h-[52vh] sm:h-[58vh] md:h-[60vh] max-h-[560px] md:max-h-[640px] object-contain object-bottom select-none ${
                    index === 0 || index === 3 ? "translate-y-3" : ""
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
