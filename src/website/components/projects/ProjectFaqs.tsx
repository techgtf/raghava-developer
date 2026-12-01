"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import {
  CommonFaqs as CommonFaqsType,
  CommonHeading,
} from "@/website/types/CommonTypes";
import { gsap, registerGSAP } from "@/website/utils/gsap";
import CommonFaqs from "../common/footer/CommonFaqs";
import SectionBgVdo from "../common/SectionBgVdo";

export interface ProjectFaqsProps {
  faqs: CommonFaqsType[];
  heading: CommonHeading;
  files: {
    charImage: string;
  };
  alt: string;
  description: string;
}

export default function ProjectFaqsSection({ ...props }: ProjectFaqsProps) {
  const { heading, description, faqs, files, alt } = props;

  const headerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const headingsRef = useRef<HTMLDivElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    registerGSAP();

    const ctx = gsap.context(() => {
      const header = headerRef.current;
      const imageEl = imageRef.current;
      const headingsEl = headingsRef.current;
      const descEl = descRef.current;

      if (!header || !imageEl || !headingsEl) return;

      const headingItems = Array.from(headingsEl.children);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: header,
          start: "top 82%",
          toggleActions: "play none none reverse",
        },
      });

      // 1. Reveal character image from bottom to top using clipPath
      tl.fromTo(
        imageEl,
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.1,
          ease: "power3.inOut",
        },
      );

      // 2. Cascade headings in from bottom
      if (headingItems.length > 0) {
        tl.fromTo(
          headingItems,
          {
            opacity: 0,
            y: 35,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: "power3.out",
          },
          "-=0.3",
        );
      }

      // 3. Slide description paragraph into place
      if (descEl) {
        tl.fromTo(
          descEl,
          {
            opacity: 0,
            y: 30,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
          },
          "-=0.2",
        );
      }
    }, headerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="pb-18 md:pb-22 md:pt-16 lg:pb-26 lg:pt-26 relative overflow-hidden">
      <div
        aria-hidden
        className="hl-bgvdo absolute bottom-0 right-[-12%] lg:right-[-2%] opacity-16 pointer-events-none"
      >
        <SectionBgVdo videoClassName="rotate-210" />
      </div>
      <div className="app-container">
        {/* section header */}
        <div
          ref={headerRef}
          className="md:flex lg:flex justify-between items-end md:gap-8 lg:gap-0"
        >
          <div className="w-[94%] md:w-[58%] lg:w-[55%] relative pl-[26%] md:pl-[18%] lg:pl-[12%]">
            <div
              ref={imageRef}
              className="center absolute left-0 w-35 md:w-[220px] lg:w-[242px] -translate-y-1 md:-translate-y-5 md:translate-x-2 lg:translate-x-0 lg:-translate-y-2 z-1 lg:pt-1 lg:pr-1 pt-4 pr-3"
            >
              <Image
                src={files.charImage}
                alt={alt || "Char Image"}
                height={400}
                width={200}
                quality={100}
                className="w-full h-full object-contain"
              />
            </div>
            <div ref={headingsRef} className="pt-20 md:pt-26 lg:pt-26">
              <h2 className="font-ramillas text-[20px] md:text-[32px] lg:text-[44px] text-primary font-light uppercase">
                {heading.main}
              </h2>
              <h2 className="font-ramillas text-[20px] md:text-[32px] lg:text-[44px] text-primary font-light uppercase text-right pt-2 lg:pt-0">
                {heading.sub}
              </h2>
              <div className="text-[#BC9450] capitalize text-6xl md:text-[88px] lg:text-[116px] font-light font-altesse lg:pl-20 pt-0 md:pt-0 lg:pt-0">
                {heading.cursive}
              </div>
            </div>
          </div>
          <p
            ref={descRef}
            className="md:w-[32%] lg:w-[25%] pt-14 md:pt-0 lg:pt-18 text-[#252824] font-jost font-normal text-sm"
          >
            {description}
          </p>
        </div>
        <CommonFaqs faqs={faqs} />
      </div>
    </div>
  );
}
