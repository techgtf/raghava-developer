"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger, registerGSAP } from "@/website/utils/gsap";
import Watermark from "../common/Watermark";

export interface USPItem {
  image: string;
  cursiveTitle: string;
  title: string;
  description: string;
  alt?: string;
  watermark?: string;
}

export interface USPProps {
  sectionLabel: string;
  items: USPItem[];
}

export default function USP({ sectionLabel, items }: USPProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const blurRefs = useRef<(HTMLDivElement | null)[]>([]);
  const leftTextRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rightTextRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cursorRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const slideScrollOffsetsRef = useRef<number[]>([]);

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    registerGSAP();

    if (!items.length) return;

    let ctx: gsap.Context | undefined;
    let cancelled = false;

    document.fonts.ready.then(() => {
      if (cancelled || !sectionRef.current) return;

      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: () => `+=${items.length * window.innerHeight * 2}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const progress = self.progress;
              const thresholds = slideScrollOffsetsRef.current;
              let current = 0;
              for (let i = 0; i < thresholds.length; i++) {
                if (progress >= thresholds[i] - 0.02) {
                  current = i;
                }
              }
              setActiveIndex((prev) => (prev !== current ? current : prev));
            },
          },
        });

        scrollTriggerRef.current = tl.scrollTrigger ?? null;

        const slideStartTimes: number[] = [];

        items.forEach((_, index) => {
          const slideEl = slideRefs.current[index];
          const blurEl = blurRefs.current[index];
          const leftEl = leftTextRefs.current[index];
          const rightEl = rightTextRefs.current[index];

          if (!slideEl || !blurEl || !leftEl || !rightEl) return;

          if (index === 0) {
            slideStartTimes.push(0);
          } else {
            slideStartTimes.push(tl.duration());
            tl.fromTo(
              slideEl,
              { clipPath: "inset(100% 0% 0% 0%)" },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 1.2,
                ease: "power2.inOut",
              },
            );
          }

          // Progressive blur rises from bottom
          tl.fromTo(
            blurEl,
            { height: 0 },
            {
              height: "clamp(240px, 34dvh, 360px)",
              duration: 0.9,
              ease: "power2.out",
            },
          );

          // Left text: left-to-right clip-path reveal (wrapper padding + negative margin preserves script swashes in Safari)
          tl.fromTo(
            leftEl,
            { clipPath: "inset(0% 100% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.0,
              ease: "power2.out",
            },
            "<+0.15",
          );

          // Right text: right-to-left clip-path reveal
          tl.fromTo(
            rightEl,
            { clipPath: "inset(0% 0% 0% 100%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.0,
              ease: "power2.out",
            },
            "<",
          );

          // Bottom-center cursor fades in with the first slide's content
          if (index === 0 && cursorRef.current) {
            tl.fromTo(
              cursorRef.current,
              { opacity: 0, y: 12 },
              {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: "power2.out",
              },
              "<",
            );
          }

          // Hold each slide briefly before next scroll transition
          tl.to({}, { duration: 0.6 });
        });

        const totalDuration = tl.duration() || 1;
        slideScrollOffsetsRef.current = slideStartTimes.map(
          (time) => time / totalDuration,
        );
      }, sectionRef);

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      scrollTriggerRef.current = null;
      ctx?.revert();
    };
  }, [items]);

  const handleDotClick = (index: number) => {
    const st = scrollTriggerRef.current;
    if (!st) return;

    const targetProgress =
      index === 0
        ? 0.2
        : Math.min(1, (slideScrollOffsetsRef.current[index] ?? 0) + 0.15);
    const targetScroll = st.start + (st.end - st.start) * targetProgress;

    window.scrollTo({
      top: targetScroll,
      behavior: "smooth",
    });
  };

  return (
    <div className="relative w-full">
      <section
        ref={sectionRef}
        className="relative w-full min-h-screen h-dvh overflow-hidden bg-black text-white select-none"
      >
        {/* Top-Left Section Label */}
        <div className="absolute top-0 left-0 right-0 z-30 pointer-events-none">
          <div className="app-container">
            <div className="pt-12 sm:pt-16 lg:pt-20">
              <p className="font-jost uppercase text-[11px] sm:text-[12px] md:text-sm tracking-[0.06em] text-white font-normal">
                {sectionLabel}
              </p>
            </div>
          </div>
        </div>

        {/* Right-Center Pagination Dots */}
        <div
          className="absolute right-4 sm:right-8 lg:right-10 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2.5"
          aria-label="USP slides navigation"
        >
          {items.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={`${item.title}-${idx}`}
                type="button"
                onClick={() => handleDotClick(idx)}
                aria-label={`View ${item.title}`}
                aria-current={isActive ? "true" : undefined}
                className={`w-2 h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  isActive
                    ? "bg-white scale-110"
                    : "border border-white/80 bg-transparent hover:border-white"
                }`}
              />
            );
          })}
        </div>

        {/* Stacked Slides */}
        {items.map((item, index) => (
          <div
            key={`${item.image}-${index}`}
            ref={(el) => {
              slideRefs.current[index] = el;
            }}
            style={{ zIndex: index + 1 }}
            className="absolute inset-0 w-full h-full overflow-hidden"
          >
            {/* Background Image */}
            <Image
              src={item.image}
              alt={item.alt || item.title}
              fill
              sizes="100vw"
              priority={index === 0}
              className="object-cover object-[50%_42%]"
            />

            <Watermark
              colorClassName={"text-white/40"}
              label={item.watermark}
            />

            {/* Radial Gradient Overlay */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(60.6% 60.6% at 50% 39.4%, rgba(0, 0, 0, 0) 15%, rgba(0, 0, 0, 0.7) 100%)",
              }}
            />

            {/* Progressive Blur Layer (scoped to bottom content height, 0px -> 30px) */}
            <div
              ref={(el) => {
                blurRefs.current[index] = el;
              }}
              aria-hidden="true"
              className="absolute bottom-0 left-0 right-0 h-0 overflow-hidden pointer-events-none z-10"
            >
              <div className="absolute bottom-0 left-0 right-0 h-[clamp(240px,34dvh,360px)]">
                {[
                  { blur: 2, start: 0, end: 25 },
                  { blur: 5, start: 15, end: 42 },
                  { blur: 10, start: 30, end: 60 },
                  { blur: 16, start: 48, end: 76 },
                  { blur: 24, start: 64, end: 90 },
                  { blur: 30, start: 78, end: 100 },
                ].map((layer) => (
                  <div
                    key={layer.blur}
                    className="absolute inset-0"
                    style={{
                      backdropFilter: `blur(${layer.blur}px)`,
                      WebkitBackdropFilter: `blur(${layer.blur}px)`,
                      maskImage: `linear-gradient(to bottom, transparent ${layer.start}%, black ${layer.end}%)`,
                      WebkitMaskImage: `linear-gradient(to bottom, transparent ${layer.start}%, black ${layer.end}%)`,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Bottom Content */}
            <div className="absolute bottom-0 left-0 right-0 z-20 pb-14 md:pb-20 lg:pb-14">
              <div className="app-container flex flex-col md:flex-row md:items-center justify-between gap-6">
                {/* Left Side: Cursive Title (Altesse) */}
                <div
                  ref={(el) => {
                    leftTextRefs.current[index] = el;
                  }}
                  className="px-12 py-10 -mx-12 -my-10 will-change-[clip-path]"
                >
                  <h2 className="font-altesse text-white font-normal text-[48px] sm:text-[64px] md:text-[68px] lg:text-[88px] xl:text-[100px] whitespace-nowrap">
                    {item.cursiveTitle}
                  </h2>
                </div>

                {/* Right Side: Heading (Ramillas) + Description (Jost) */}
                <div
                  ref={(el) => {
                    rightTextRefs.current[index] = el;
                  }}
                  className="md:text-right max-w-[409px] md:max-w-[340px] lg:max-w-[409px] will-change-[clip-path]"
                >
                  <h3 className="font-ramillas uppercase text-white font-medium text-[22px] sm:text-[26px] lg:text-[30px] leading-[1.1]">
                    {item.title}
                  </h3>
                  <p className="font-jost text-white text-[12px] sm:text-sm leading-normal lg:leading-6.5 mt-4 lg:mt-7.5 max-w-[398px] md:ml-auto">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Bottom-Center Scroll Cursor Indicator */}
        <div
          ref={cursorRef}
          aria-hidden="true"
          className="absolute hidden lg:block bottom-6 sm:bottom-12 left-1/2 -translate-x-1/2 z-30 pointer-events-none opacity-0"
        >
          <div className="w-[14px] h-[22px] rounded-full border border-white/85 flex justify-center pt-1.5">
            <span className="w-[1.5px] h-[4px] rounded-full bg-white animate-bounce" />
          </div>
        </div>
      </section>
    </div>
  );
}
