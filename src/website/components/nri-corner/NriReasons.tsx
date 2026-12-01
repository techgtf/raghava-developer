"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { CommonHeading } from "@/website/types/CommonTypes";
import { gsap, registerGSAP } from "@/website/utils/gsap";
import SectionBgVdo from "../common/SectionBgVdo";

export interface NriListionProp {
  id: string;
  item: string;
}

export interface NriReasonProps {
  nriList: NriListionProp[];
  heading: CommonHeading;
  files: {
    charImage: string;
  };
  alt: string;
}

export default function NriReasons({ ...props }: NriReasonProps) {
  const { nriList, heading, alt, files } = props;

  const sectionRef = useRef<HTMLDivElement>(null);
  const ringsRef = useRef<HTMLDivElement>(null);
  const charRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGSAP();

    const ctx = gsap.context(() => {
      const section = sectionRef.current;
      const rings = ringsRef.current;
      const charEl = charRef.current;
      const headingEl = headingRef.current;
      const listEl = listRef.current;

      if (!section) return;

      // 1-3. Main Header Timeline: Rings -> Image -> Headings
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });

      // Step 1: Concentric rings reveal
      const ringEls = rings?.querySelectorAll<HTMLElement>(".concentric-ring");

      if (ringEls && ringEls.length > 0) {
        tl.fromTo(
          ringEls,
          {
            scale: 0.5,
            opacity: 0,
          },
          {
            scale: 1,
            opacity: 1,
            duration: 1.0,
            stagger: 0.15,
            ease: "power2.out",
          },
          0,
        );
      }

      // Step 2: Character image reveals simultaneously
      if (charEl) {
        tl.fromTo(
          charEl,
          {
            clipPath: "inset(100% 0% 0% 0%)",
            opacity: 0,
            y: 30,
          },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            y: 0,
            duration: 1.1,
            ease: "power3.inOut",
          },
          0,
        );
      }

      // Step 3: Heading reveals after image
      const headingItems = headingEl ? Array.from(headingEl.children) : [];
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
            stagger: 0.15,
            ease: "power3.out",
          },
          "-=0.2",
        );
      }

      // Step 4: Listing boxes animate one-by-one as they enter the viewport
      const boxes = listEl?.querySelectorAll<HTMLElement>(".nri-reason-card");
      if (boxes && boxes.length > 0) {
        boxes.forEach((box) => {
          gsap.fromTo(
            box,
            {
              opacity: 0,
              y: 45,
            },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              // delay: 0.5,
              ease: "power3.out",
              scrollTrigger: {
                trigger: box,
                start: "top 88%",
                toggleActions: "play none none reverse",
              },
            },
          );
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={sectionRef} className="pb-18 sm:-mt-16 lg:mt-0 lg:pb-26 lg:pt-26 relative overflow-visible">
      <div
        aria-hidden
        className="absolute inset-0 opacity-16 pointer-events-none z-0"
      >
        <div className="sticky top-20 lg:top-28 ml-auto w-fit">
          <SectionBgVdo videoClassName="rotate-180" />
        </div>
      </div>
      {/* Rings — exact Figma values (Ellipse 13/12/11), relative to section top-left.
          Clipped so the negative-top part hides under the hero like in Figma. */}
      <div
        ref={ringsRef}
        aria-hidden="true"
        className="lg:block hidden absolute inset-0 overflow-clip pointer-events-none z-0"
      >
        {/* Sticky anchor: starts at section padding (104px = lg:py-26) and
            sticks at lg:top-28 — same as the sticky character column. */}
        <div className="sticky top-28 mt-26 h-0">
          {[
            { left: -268, top: -118, size: 449 },
            { left: -250, top: -86, size: 524 },
            { left: -175, top: -36, size: 570 },
          ].map(({ left, top, size }) => (
            <div
              key={size}
              className="concentric-ring absolute rounded-full border border-[#DE8C0033]"
              style={{ left, top: top - 104, width: size, height: size }}
            />
          ))}
        </div>
      </div>
      <div className="app-container relative z-1">
        <div className="flex flex-col lg:flex-row justify-between items-start gap-12 lg:gap-8">
          {/* Sticky Left Column: Concentric Rings + Character Image */}
          <div className="lg:sticky -top-20 self-start w-full lg:w-[40%] flex justify-center lg:justify-start items-center z-10 shrink-0">
            {/* Character Image */}
            <div
              ref={charRef}
              className="char w-[150px] sm:w-[200px] md:w-[230px] lg:w-[305px] max-w-full mx-auto pr-0 lg:pr-0"
            >
              <Image
                src={files.charImage}
                alt={alt || "Char Image"}
                height={500}
                width={250}
                className="w-full h-auto object-contain"
              />
            </div>
          </div>

          {/* Right Column: Headings and the 6 Reason Boxes */}
          <div className="w-full lg:w-[58%] lg:pr-30">
            {/* Section Headings */}
            <div ref={headingRef} className="pb-25 sm:pb-14 md:pb-16 lg:pb-25 lg:ml-[-20%] max-w-full lg:max-w-[611px]">
              <h2 className="font-ramillas text-[20px] sm:text-[28px] md:text-[34px] lg:text-[44px] sm:text-center lg:text-left text-primary font-light uppercase">
                {heading.main}
              </h2>

              <div className="text-secondary capitalize text-6xl sm:text-7xl md:text-8xl lg:text-[116px] font-light font-altesse text-center lg:text-right pt-0 sm:pt-1 lg:pt-3">
                {heading.cursive}
              </div>
            </div>

            {/* 6 Reason Boxes */}
            <div
              ref={listRef}
              className="flexlist flex justify-center lg:justify-between flex-wrap gap-y-6 sm:gap-x-6 md:gap-x-8 lg:gap-x-0"
            >
              {nriList.map((item, index) => {
                const num = index + 1;
                return (
                  <div
                    className={`nri-reason-card h-[369px] w-full sm:w-[calc(50%-12px)] max-w-[300px] tracking-[-0.5px] capitalize border border-[#183C3599] py-6 px-8 flex flex-col justify-between bg-[#F5F0E7] ${
                      num % 2 === 0 ? "lg:mt-25" : "lg:mt-5"
                    }`}
                    key={item.id}
                  >
                    <span className="block text-primary text-[48px] font-normal font-ramillas">
                      {num}.
                    </span>
                    <p className="text-primary pb-2 text-base text-[22px] font-ramillas font-light leading-snug">
                      {item.item}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
