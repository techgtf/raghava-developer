"use client";
import { CommonHeading } from "@/website/types/CommonTypes";
import Image from "next/image";
import React, { useEffect, useRef } from "react";
import SectionBgVdo from "../common/SectionBgVdo";
import Calculator from "./Calculator";
import { gsap, registerGSAP } from "@/website/utils/gsap";

export interface EmiContainerProps {
  heading: CommonHeading;
  files: {
    charImage: string;
  };
  alt: string;
}

export default function EmiContainer({ ...props }: EmiContainerProps) {
  const { heading, files, alt } = props;
  const headerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const headingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGSAP();

    const ctx = gsap.context(() => {
      // Character image: curtain reveal from bottom with blur-to-sharp
      gsap.fromTo(
        imageRef.current,
        {
          clipPath: "inset(100% 0% 0% 0%)",
          y: 60,
          opacity: 0,
          filter: "blur(12px)",
        },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 1.6,
          ease: "expo.out",
          scrollTrigger: {
            trigger: headerRef.current,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        },
      );

      // Whole heading: left-to-right clip-path wipe with a soft rise.
      // Negative right/left insets leave room for "OWN THE" overhang and "Dreams" swashes.
      gsap.fromTo(
        headingsRef.current,
        {
          clipPath: "inset(-20% 100% -20% -10%)",
          y: 20,
        },
        {
          clipPath: "inset(-20% -40% -20% -10%)",
          y: 0,
          duration: 1.8,
          delay: 0.2,
          ease: "power3.inOut",
          scrollTrigger: {
            trigger: headerRef.current,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        },
      );
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <div ref={containerRef} className="py-18 lg:py-26 relative overflow-hidden">
      <div
        aria-hidden
        className="absolute top-0 right-[-12%] lg:right-[-5%] opacity-16 pointer-events-none"
      >
        <SectionBgVdo videoClassName="rotate-145" />
      </div>
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* section header */}
        <div
          ref={headerRef}
          className="relative z-10 max-w-[1088px] mx-auto flex items-center md:justify-center lg:justify-start -mb-0.5 lg:-mb-0.5"
        >
          <div ref={imageRef} className="w-30 md:w-[240px] lg:w-[350px] shrink-0">
            <Image
              src={files.charImage}
              alt={alt || "Char Image"}
              height={400}
              width={200}
              className="block w-full h-auto object-contain translate-y-1 md:translate-y-2 lg:translate-y-3"
            />
          </div>
          <div
            ref={headingsRef}
            className="w-fit min-w-0 ml-2 sm:ml-3 md:ml-6 lg:ml-10 -mt-4 md:-mt-7 lg:-mt-10"
          >
            <h2 className="emi-heading-main font-ramillas whitespace-nowrap text-[17px] sm:text-[20px] md:text-[32px] lg:text-[44px] text-primary font-light uppercase">
              {heading.main}
            </h2>
            <h2 className="emi-heading-sub font-ramillas whitespace-nowrap text-[17px] sm:text-[20px] md:text-[32px] lg:text-[44px] text-primary font-light uppercase text-right pt-1 md:pt-0 lg:pt-0 mr-[-18%]">
              {heading.sub}
            </h2>
            <div className="emi-heading-cursive text-secondary capitalize text-[45px] sm:text-6xl md:text-[84px] lg:text-[116px] font-light font-altesse text-left whitespace-nowrap pl-[22%] leading-[0.8] -mt-1 md:-mt-3 lg:-mt-4">
              {heading.cursive}
            </div>
          </div>
        </div>
        <Calculator />
      </div>
    </div>
  );
}
