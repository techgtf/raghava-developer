"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Button from "@/website/components/common/Button";
import { CommonHeading } from "@/website/types/CommonTypes";
import useZoomOut from "@/website/hooks/useZoomOut";
import useClip from "@/website/hooks/useClip";
import { gsap, ScrollTrigger, registerGSAP } from "@/website/utils/gsap";
import Footer from "./Footer";

export interface CommonContactProps {
  tag?: string;
  heading?: CommonHeading;
  buttonLabel?: string;
  buttonHref?: string;
  bgImage?: string;
  className?: string;
}

export default function CommonContact({
  tag = "LET'S CONNECT",
  heading = {
    main: "LET'S GO",
    sub: "BEYOND THE",
    cursive: "Obvious",
  },
  buttonLabel = "CONNECT NOW",
  buttonHref = "/contact",
  bgImage = "/common/contact-bg.webp",
  className = "",
}: CommonContactProps) {
  const footerRevealRef = useRef<HTMLDivElement>(null);

  // Background Zoom
  const { containerRef, imageRef } = useZoomOut<HTMLDivElement, HTMLDivElement>(
    {
      initialScale: 1.4,
      finalScale: 1,
      start: "top bottom",
      end: "center center",
      scrub: true,
    },
  );

  // Center Card clip-reveal
  const { clipRef } = useClip<HTMLDivElement, HTMLDivElement>({
    triggerRef: containerRef,
    preset: "bottom-to-top",
    start: "top 80%",
    end: "center center",
    scrub: true,
  });

  // Footer Cut Reveal over CommonContact
  useEffect(() => {
    registerGSAP();

    const triggerEl = containerRef.current;
    const footerEl = footerRevealRef.current;
    if (!triggerEl || !footerEl) return;

    // In CommonContact.tsx
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerEl,
          start: "top top",
          end: "+=200%", // 1. Increase total pinned scroll distance
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      // 2. EXTRA SCROLL HOLD: Keeps the footer hidden for the first 50% of the scroll
      tl.to({}, { duration: 0.5 });

      // 3. REVEAL: Reveals the footer during the remaining scroll
      tl.fromTo(
        footerEl,
        { opacity: 0, zIndex: 0, pointerEvents: "none" },
        {
          opacity: 1,
          zIndex: 20,
          pointerEvents: "auto",
          ease: "none",
          duration: 0.5,
        },
      );
    }, triggerEl);

    ScrollTrigger.sort();
    ScrollTrigger.refresh();

    return () => ctx.revert();
  }, [containerRef]);

  return (
    <div className="relative w-full">
      <section
        ref={containerRef}
        className={`relative z-10 w-full min-h-screen overflow-hidden flex flex-col justify-between items-center py-10 sm:py-12 lg:py-14 2xl:py-16 ${className}`}
      >
        {/* 1. BACKGROUND IMAGE (Underneath layer) */}
        <div
          ref={imageRef}
          className="absolute inset-0 z-0 will-change-transform"
        >
          <Image
            src={bgImage}
            alt="Contact Background"
            fill
            priority
            sizes="100vw"
            className="object-cover object-top"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
        </div>

        <div className="hidden sm:block" />

        {/* 2. CENTER WHITE CARD */}
        <div
          ref={clipRef}
          className="relative w-[260px] h-[320px] sm:w-[310px] sm:h-[380px] md:w-[340px] md:h-[410px] lg:w-[370px] lg:h-[440px] 2xl:w-[420px] 2xl:h-[500px] bg-white flex flex-col justify-between px-7 pb-7 pt-5 sm:px-9 sm:pb-9 sm:pt-6 md:px-10 md:pb-10 md:pt-7 lg:px-12 lg:pb-12 lg:pt-8 2xl:px-14 2xl:pb-14 2xl:pt-9 text-center my-auto will-change-[clip-path]"
        >
          <div className="text-center">
            <span className="font-jost text-[11px] md:text-xs 2xl:text-[13px] tracking-[0.25em] text-[#252824]/85 uppercase font-medium">
              {tag}
            </span>
          </div>

          <div className="flex flex-col justify-center w-full pb-2 sm:pb-3 lg:pb-4">
            <h2 className="font-ramillas text-2xl sm:text-[1.75rem] md:text-[2rem] lg:text-[2.2rem] 2xl:text-[2.5rem] text-[#252824] tracking-wide uppercase leading-none font-normal text-left">
              {heading?.main || "YOUR NEXT"}
            </h2>
            <h2 className="font-ramillas text-2xl sm:text-[1.75rem] md:text-[2rem] lg:text-[2.2rem] 2xl:text-[2.5rem] text-[#252824] tracking-wide uppercase leading-none font-normal text-right pt-2 lg:pt-2.5">
              {heading?.sub || "CHAPTER"}
            </h2>
            <span className="font-altesse -mt-1 text-[56px] sm:text-7xl md:text-[5.25rem] lg:text-[6.5rem] 2xl:text-[8rem] text-secondary leading-[0.9] lg:leading-none capitalize block text-left select-none">
              {heading?.cursive || "Begins"}
            </span>
          </div>
        </div>

        {/* 3. BOTTOM BUTTON */}
        <div className="relative z-1 mt-6 sm:mt-8">
          <Button
            href={"#"}
            variant="white"
            showUnderline={true}
            label={buttonLabel}
            iconInvert="invert-100"
            className="hover:text-secondary transition-colors text-xs lg:text-[13px] tracking-[0.22em] font-normal"
          />
        </div>

        {/* 4. FOOTER: ABSOLUTELY POSITIONED OVER THE ENTIRE SECTION */}
        <div
          ref={footerRevealRef}
          className="absolute inset-0 w-full h-full will-change-[clip-path] text-white"
          style={{
            opacity: 0,
            pointerEvents: "none",
            backdropFilter: "blur(10px)",
          }}
        >
          <div className="absolute inset-0 bg-linear-to-t from-black via-black/60 to-transparent pointer-events-none" />
          <Footer />
        </div>
      </section>
    </div>
  );
}
