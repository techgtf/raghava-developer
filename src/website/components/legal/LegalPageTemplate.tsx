"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap, registerGSAP } from "@/website/utils/gsap";
import CommonHero, {
  CommonHeroProps,
} from "@/website/components/common/CommonHero";
import { CommonHeading } from "@/website/types/CommonTypes";
import SectionBgVdo from "../common/SectionBgVdo";

export interface LegalSection {
  title: string;
  paragraphs: string[];
}

export interface LegalSectionHeader {
  heading: CommonHeading;
  files?: {
    charImage: string;
  };
  alt?: string;
  shortDescription?: string;
}

export interface LegalPageData {
  hero: CommonHeroProps["data"];
  sectionHeader: LegalSectionHeader;
  content?: string;
  introParagraph?: string;
  sections?: LegalSection[];
}

export interface LegalPageTemplateProps {
  data: LegalPageData;
  /** Tailwind width class(es) for the title block, e.g. "w-[600px]". */
  width?: string;
}

export default function LegalPageTemplate({
  data,
  width = "w-[430px]",
}: LegalPageTemplateProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mascotRef = useRef<HTMLDivElement>(null);
  const { hero, sectionHeader, content, introParagraph, sections } = data;

  const leadText = sectionHeader.shortDescription || introParagraph;
  const charImage = sectionHeader.files?.charImage;
  const charAlt = sectionHeader.alt || "Raghava Mascot";
  const { main, sub, cursive } = sectionHeader.heading || {};
  const hasHeading = Boolean(main || sub || cursive);

  useEffect(() => {
    registerGSAP();

    const ctx = gsap.context(() => {
      // Mascot entrance animation on scroll (animates inner image so sticky wrapper stays clean)
      const mascotImg = mascotRef.current?.querySelector("img");
      if (mascotImg) {
        gsap.from(mascotImg, {
          clipPath: "inset(100% 0 0 0)",
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: mascotRef.current,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        });
      }

      // Content Title & Script Entrance
      gsap.from(".legal-content-title", {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".legal-content-title",
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });

      // Numbered sections staggered entrance (if rendered as items)
      gsap.utils.toArray<HTMLElement>(".legal-section-item").forEach((el) => {
        gsap.from(el, {
          y: 40,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            toggleActions: "play none none reverse",
          },
        });
      });

      // HTML content paragraphs & headers subtle reveal
      const htmlContentEl = document.querySelector(".legal-html-content");
      if (htmlContentEl) {
        gsap.from(htmlContentEl.children, {
          y: 30,
          opacity: 0,
          stagger: 0.08,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: htmlContentEl,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        });
      }
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [data]);

  return (
    <div ref={containerRef} className="w-full bg-[#F4F0E7] overflow-x-clip">
      {/* 1. Standard Site CommonHero Component */}
      <CommonHero data={hero} />

      {/* 2. Main Legal Content Section */}
      <section className="relative w-full py-16 sm:py-24 lg:py-28">
        <div
          aria-hidden
          className="absolute top-20 right-[-12%] lg:right-[-12%] opacity-16 pointer-events-none"
        >
          <SectionBgVdo videoClassName="rotate-160" />
        </div>
        <div className="app-container-small relative z-10 flex flex-col md:flex-row items-start justify-between gap-8 md:gap-10 lg:gap-14 xl:gap-16">
          {/* Left Column: Mascot Character (Sticky on Tablet & Desktop) */}
          {charImage && (
            <div
              ref={mascotRef}
              className="hidden md:block md:sticky md:top-24 lg:top-28 xl:top-32 shrink-0 md:w-48 lg:w-64 xl:w-80 pt-1 select-none self-start"
            >
              <Image
                src={charImage}
                alt={charAlt}
                width={400}
                height={600}
                sizes="(min-width: 1280px) 320px, (min-width: 1024px) 256px, 192px"
                className="w-full h-auto object-contain md:translate-x-0 lg:-translate-x-10 drop-shadow-[0_4px_12px_rgba(0,0,0,0.06)]"
              />
            </div>
          )}

          {/* Right Column: Title + Intro + Content */}
          <div className="w-full flex-1 md:min-w-0 max-w-3xl mr-0">
            {/* Header Row on Mobile (< md) & Title Block on Tablet (md..lg) */}
            <div
              className={`flex lg:hidden items-center gap-5 sm:gap-8 mb-8 sm:mb-12 ${
                hasHeading ? "md:mb-10" : "md:hidden"
              }`}
            >
              {charImage && (
                <div className="shrink-0 w-22 sm:w-24 md:hidden select-none">
                  <Image
                    src={charImage}
                    alt={charAlt}
                    width={140}
                    height={240}
                    className="w-full h-auto object-contain"
                  />
                </div>
              )}

              {/* Title Block (Mobile & Tablet) */}
              {hasHeading && (
              <div className="legal-content-title flex flex-col pt-1 md:w-fit md:max-w-full">
                <h2 className="font-ramillas text-2xl sm:text-3xl md:text-[36px] uppercase text-[#252824] font-light leading-[1.12]">
                  {sectionHeader.heading.main && (
                    <span className="block">{sectionHeader.heading.main}</span>
                  )}
                  {sectionHeader.heading.sub && (
                    <span className="block mt-2 md:mt-3 text-right">
                      {sectionHeader.heading.sub}
                    </span>
                  )}
                </h2>
                {sectionHeader.heading.cursive && (
                  <span className="font-altesse text-5xl sm:text-6xl md:text-[84px] text-secondary leading-[0.8] md:leading-[0.9] select-none -mt-2 ml-2 md:ml-0 md:text-center block">
                    {sectionHeader.heading.cursive}
                  </span>
                )}
              </div>
              )}
            </div>

            {/* Title Block (Desktop >= lg) */}
            {hasHeading && (
            <div className={`hidden lg:flex absolute left-[20%] top-15 legal-content-title flex-col ${width}`}>
              <h2 className="font-ramillas text-2xl text-[44px] uppercase text-[#252824] font-light leading-[1.12]">
                {sectionHeader.heading.main && (
                  <span className="block">{sectionHeader.heading.main}</span>
                )}
                {sectionHeader.heading.sub && (
                  <span className="block mt-4 text-right">
                    {sectionHeader.heading.sub}
                  </span>
                )}
              </h2>
              {sectionHeader.heading.cursive && (
                <span className="font-altesse text-center text-[116px] text-secondary leading-none select-none -mt-2 block">
                  {sectionHeader.heading.cursive}
                </span>
              )}
            </div>
            )}

            {hasHeading && <div className="lg:h-85" />}

            {/* Intro Lead Paragraph */}
            {leadText && (
              <p className="font-jost text-xs sm:text-[13.5px] lg:text-[14px] text-[#4A4D4A] leading-[1.8] mb-10 sm:mb-14 font-normal">
                {leadText}
              </p>
            )}

            {/* Rich HTML Content from CMS */}
            {content ? (
              <div
                className="legal-html-content space-y-6 [&>h2]:font-ramillas [&>h2]:text-lg [&>h2]:sm:text-xl [&>h2]:lg:text-[22px] [&>h2]:text-[#252824] [&>h2]:font-medium [&>h2]:mt-8 [&>h2]:mb-3 [&>h2]:tracking-wide [&>p]:font-jost [&>p]:text-xs [&>p]:sm:text-[13.5px] [&>p]:lg:text-[14px] [&>p]:text-[#555] [&>p]:leading-[1.8] [&>p]:font-normal [&>p]:mb-4 [&_strong]:font-medium [&_strong]:text-[#252824]"
                dangerouslySetInnerHTML={{ __html: content }}
              />
            ) : sections && sections.length > 0 ? (
              <div className="space-y-8 sm:space-y-12">
                {sections.map((section, idx) => (
                  <div key={idx} className="legal-section-item">
                    <h3 className="font-ramillas text-lg sm:text-xl lg:text-[22px] text-[#252824] font-medium mb-3 sm:mb-4 tracking-wide">
                      {section.title}
                    </h3>
                    <div className="space-y-3 sm:space-y-4">
                      {section.paragraphs.map((p, pIdx) => (
                        <p
                          key={pIdx}
                          className="font-jost text-xs sm:text-[13.5px] lg:text-[14px] text-[#555] leading-[1.8] font-normal"
                        >
                          {p}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
