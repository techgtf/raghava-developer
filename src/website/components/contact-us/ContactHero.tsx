"use client";

import React, { useEffect, useRef } from "react";
import { registerGSAP, gsap, SplitText } from "@/website/utils/gsap";

export interface CntactnHeroProps {
  heading: {
    tagLine: string;
    main: string;
    sub: string;
    cursive: string;
  };
}

export default function ContactHero({ heading }: CntactnHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLDivElement>(null);
  const tagLineRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    registerGSAP();

    let split: SplitText | null = null;
    const ctx = gsap.context(() => {
      split = SplitText.create(".hero-split-text", {
        type: "words,chars",
      });

      const tl = gsap.timeline();

      if (tagLineRef.current) {
        tl.from(tagLineRef.current, {
          y: 20,
          opacity: 0,
          duration: 0.8,
          ease: "power2.out",
        });
      }

      tl.from(
        split.chars,
        {
          y: 50,
          opacity: 0,
          stagger: 0.03,
          duration: 0.6,
          ease: "back.out(1.7)",
        },
        "-=0.2",
      );
    }, containerRef);

    return () => {
      split?.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section
      className="w-full pt-10 md:pt-24 lg:pt-30 pb-2 md:pb-16 lg:pb-26 lg:min-h-screen"
      ref={containerRef}
    >
      <div className="app-container">
        <div className="h-px bg-[#183C3533]/80 w-full mt-10 md:mt-6 lg:mt-0 mb-6 md:mb-10 lg:mb-12" />
        <span
          ref={tagLineRef}
          className="font-ramillas text-sm md:text-base lg:text-lg font-normal uppercase text-primary block"
        >
          {heading.tagLine}
        </span>
        <div className="w-[74%] max-w-[260px] sm:max-w-[360px] md:max-w-none md:w-[88%] lg:w-[85%] relative flex items-end mx-auto md:mr-0 pt-5 sm:pt-6 md:pt-4 lg:pt-0">
          <div className="left w-full md:w-[70%] lg:w-[70%] relative z-10 text-left pb-0 md:pb-4 lg:pb-6">
            <h1 className="hero-split-text py-0.5 md:py-0 lg:py-0 font-ramillas text-[46px] sm:text-[64px] md:text-[112px] lg:text-[160px] text-primary uppercase tracking-wide leading-none md:leading-tight font-light">
              {heading.main}
            </h1>
            <h1 className="hero-split-text py-0.5 md:py-0 lg:py-0 font-ramillas text-[46px] sm:text-[64px] md:text-[112px] lg:text-[160px] text-primary uppercase tracking-wide leading-none md:leading-tight font-light text-right">
              {heading.sub}
            </h1>
            <h1 className="hero-split-text py-0.5 md:py-0 lg:py-0 font-ramillas text-[46px] sm:text-[64px] md:text-[112px] lg:text-[160px] text-primary uppercase tracking-wide leading-none md:leading-tight font-light">
              {heading.cursive}
            </h1>
          </div>
          <div
            ref={videoRef}
            className="vidoe hidden md:block lg:block w-[34%] absolute right-0"
          >
            <video
              src={"/contactus/contact-hero.mp4"}
              preload="auto"
              muted
              // loop
              playsInline
              autoPlay={true}
              className="mix-blend-darken"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
