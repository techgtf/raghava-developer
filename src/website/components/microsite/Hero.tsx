"use client";

import React, { useEffect, useRef } from "react";
import { gsap, registerGSAP } from "@/website/utils/gsap";

export interface MicrositeHeroProps {
  title: string;
  cursiveText: string;
  description: string;
  location: string;
  projectLabel: string;
  videoSrc: string;
  alt?: string;
  watermark?: string;
}

export default function Hero({
  title,
  cursiveText,
  description,
  location,
  projectLabel,
  videoSrc,
}: MicrositeHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const videoWrapRef = useRef<HTMLDivElement>(null);
  const cursiveRef = useRef<HTMLSpanElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const videoClipRef = useRef<HTMLDivElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const videoCoverRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef<HTMLButtonElement>(null);
  const scrollBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    registerGSAP();

    let ctx: gsap.Context | undefined;
    let cancelled = false;

    // Wait for web fonts so the title/cursive don't reflow mid-animation
    // (a late font swap shifts the layout and makes the video jump).
    document.fonts.ready.then(() => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          delay: 0.1,
          defaults: { ease: "power2.inOut", duration: 1.5 },
        });

        // Left → right reveal (clearProps so cursive swashes aren't clipped after)
        tl.fromTo(
          titleRef.current,
          { clipPath: "inset(-15% 100% -15% 0%)" },
          {
            clipPath: "inset(-15% 0% -15% 0%)",
            clearProps: "clipPath",
          },
        )
          // Bottom → top reveal via a cover that shrinks toward the top.
          // The video box itself is never animated, so it can't jump.
          .to(
            videoCoverRef.current,
            { scaleY: 0, transformOrigin: "50% 0%" },
            "<",
          )
          .fromTo(
            descRef.current,
            { clipPath: "inset(0% 100% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", clearProps: "clipPath" },
            "<",
          )
          // Negative insets so the script swashes/descender (the "g") that
          // overflow the text box aren't cut off during the reveal.
          .fromTo(
            cursiveRef.current,
            { clipPath: "inset(-50% 100% -50% -25%)" },
            { clipPath: "inset(-50% -25% -50% -25%)", clearProps: "clipPath" },
            "<",
          )
          .fromTo(
            [metaRef.current, mouseRef.current],
            { y: 20, opacity: 0 },
            { y: 0, opacity: 1 },
            "<",
          )
          .fromTo(scrollBtnRef.current, { opacity: 0 }, { opacity: 1 }, "<");
      }, sectionRef);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  const handleScrollDown = () => {
    window.scrollBy({
      top: window.innerHeight,
      behavior: "smooth",
    });
  };

  return (
    <section
      ref={sectionRef}
      style={{ "--u": "min(1vw, 1.6dvh)" } as React.CSSProperties}
      className="relative min-h-full md:min-h-dvh w-full bg-[#F5F0E7] text-primary flex flex-col justify-between pt-22 md:pt-28 lg:pt-32 pb-8 overflow-x-clip"
    >
      {/* Main Editorial Composition */}
      <div className="flex-1 flex flex-col w-full">
        <div className="app-container w-full flex-1 flex flex-col">
          <div className="border-t border-primary/15 flex-1 flex flex-col justify-center">
            <div className="relative w-full pt-5 sm:pt-8 lg:pt-[calc(var(--u)*2.5)]">
              {/* Top-left Display Title overlapping the video's top-left corner */}
              <h1
                ref={titleRef}
                style={{ clipPath: "inset(-15% 100% -15% 0%)" }}
                className="relative z-20 w-fit font-ramillas uppercase text-primary font-light leading-[0.8] text-[76px] sm:text-[116px] md:text-[148px] lg:text-[calc(var(--u)*16)] select-none -mb-5 sm:-mb-9 md:-mb-12 lg:mb-[calc(-4*var(--u))] pointer-events-none"
              >
                {title}
              </h1>

              {/* Equal side columns keep the video centred on the page */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-4 sm:gap-6 lg:gap-0">
                {/* Left Column: Description */}
                <div className="order-2 lg:order-1 md:self-center lg:self-auto lg:pt-[calc(var(--u)*11)] lg:pr-6">
                  <p
                    ref={descRef}
                    style={{ clipPath: "inset(0% 100% 0% 0%)" }}
                    className="font-jost text-[13px] leading-normal lg:leading-5.5 text-[#252824] max-w-[303px] md:max-w-[360px] lg:max-w-[303px]"
                  >
                    {description}
                  </p>
                </div>

                {/* Center Column: Video + Circular Play Button + Metadata */}
                <div
                  ref={videoWrapRef}
                  className="order-1 md:col-span-2 lg:col-span-1 lg:order-2 relative z-10"
                >
                  <div className="w-full lg:w-[min(46vw,72dvh)]">
                    <div
                      ref={videoClipRef}
                      className="relative w-full aspect-[535/349] overflow-hidden"
                    >
                      <video
                        src={videoSrc}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover block"
                      />
                      <div
                        ref={videoCoverRef}
                        aria-hidden="true"
                        className="absolute inset-0 bg-[#F5F0E7] will-change-transform"
                      />
                    </div>

                    {/* Metadata row directly beneath video */}
                    <div
                      ref={metaRef}
                      style={{ opacity: 0, transform: "translateY(20px)" }}
                      className="mt-3 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-1.5 text-[12px] md:text-sm font-jost leading-normal lg:leading-6.5 text-[#252824]">
                        <svg
                          className="w-3.5 h-3.5 shrink-0 fill-primary"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
                        </svg>
                        <span>{location}</span>
                      </div>

                      <span className="font-jost text-[10px] md:text-[13px] leading-normal lg:leading-6.5 uppercase text-[#A1885D]">
                        {projectLabel}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Cursive "Living" */}
                <div className="order-3 lg:self-end flex justify-end lg:pl-[calc(var(--u)*3)] lg:pb-(--u)">
                  <span
                    ref={cursiveRef}
                    style={{ clipPath: "inset(-50% 100% -50% -25%)" }}
                    className="inline-block font-altesse text-primary font-normal leading-[0.9] text-[64px] sm:text-[80px] md:text-[88px] lg:text-[calc(var(--u)*9.4)] select-none whitespace-nowrap"
                  >
                    {cursiveText}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Indicators */}
      <div ref={bottomBarRef} className="app-container w-full">
        <div className="relative flex items-center justify-end pt-8">
          {/* Center Mouse Indicator */}
          <button
            type="button"
            onClick={handleScrollDown}
            ref={mouseRef}
            style={{ opacity: 0, transform: "translateY(20px)" }}
            aria-label="Scroll down"
            className="absolute left-1/2 -ml-[7px] w-[14px] h-[22px] rounded-full border border-primary/80 hidden lg:flex justify-center pt-1.5 hover:border-primary transition-colors cursor-pointer"
          >
            <span className="w-[1.5px] h-[4px] rounded-full bg-primary animate-bounce" />
          </button>

          {/* Right SCROLL ↓ */}
          <button
            ref={scrollBtnRef}
            style={{ opacity: 0 }}
            type="button"
            onClick={handleScrollDown}
            className="flex items-center gap-2 font-jost text-[10px] md:text-sm lg:leading-6.5 leading-normal uppercase text-[#252824] cursor-pointer"
          >
            <span>SCROLL</span>
            <svg
              className="w-3.5 h-3.5 stroke-current animate-bounce"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3v18M5.5 14.5 12 21l6.5-6.5"
              />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
