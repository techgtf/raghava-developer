"use client";
import useClip from "@/website/hooks/useClip";
import { gsap, registerGSAP } from "@/website/utils/gsap";
import Image from "next/image";
import React, { useEffect, useRef } from "react";
import Watermark from "../common/Watermark";

interface MicroOverviewItem {
  id: string;
  digit: string;
  text: string;
}

export interface MicroOverviewProps {
  files: {
    desktopImage: string;
    MobileImage: string;
    logo: string;
  };
  alt: string;
  watermark?: string;
  heading: string;
  description: string;
  list: MicroOverviewItem[];
}

export default function MicroOverview({ ...props }: MicroOverviewProps) {
  const { files, alt, watermark, heading, description, list } = props;
  const containerRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const overviewLabelRef = useRef<HTMLSpanElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const statsContainerRef = useRef<HTMLDivElement>(null);

  const { clipRef: imgDivRef } = useClip<HTMLDivElement, HTMLDivElement>({
    triggerRef: containerRef,
    preset: "bottom-to-top",
    start: "top 80%",
    end: "center center",
    scrub: false,
  });

  useEffect(() => {
    registerGSAP();

    let ctx: gsap.Context | undefined;
    let cancelled = false;

    const setupAnimations = () => {
      if (cancelled || !containerRef.current) return;

      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        });

        // 1. Logo: reveal from left to right
        if (logoRef.current) {
          tl.fromTo(
            logoRef.current,
            { clipPath: "inset(0% 100% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1,
              ease: "power2.out",
              clearProps: "clipPath",
            },
          );
        }

        // 2. Overview badge: fade in
        if (overviewLabelRef.current) {
          tl.fromTo(
            overviewLabelRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.8, ease: "power2.out" },
            "<0.15",
          );
        }

        // 3. Heading & Description: reveal from left to right
        const revealTargets = [headingRef.current, descRef.current].filter(
          Boolean,
        );
        if (revealTargets.length > 0) {
          tl.fromTo(
            revealTargets,
            { clipPath: "inset(0% 100% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.1,
              stagger: 0.2,
              ease: "power2.out",
              clearProps: "clipPath",
            },
            "-=0.4",
          );
        }

        // 4. Stats items: slide in from right to left
        if (statsContainerRef.current) {
          const items = statsContainerRef.current.querySelectorAll(
            ".overview-stat-item",
          );
          if (items.length > 0) {
            tl.fromTo(
              items,
              { x: 60, opacity: 0 },
              {
                x: 0,
                opacity: 1,
                duration: 0.9,
                stagger: 0.09,
                ease: "power3.out",
                clearProps: "transform,opacity",
              },
              "-=0.6",
            );
          }
        }
      }, containerRef);
    };

    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.ready.then(setupAnimations);
    } else {
      setupAnimations();
    }

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <div ref={containerRef} className="bg-primary py-4 min-h-screen relative">
      <div className="max-w-[1367px] mx-auto p-4 md:p-8 lg:p-4 lg:flex items-start justify-between relative">
        <div
          ref={imgDivRef}
          className="w-full lg:w-[64%] lg:sticky top-4 self-start"
        >
          <div className="relative">
            <Image
              src={files.desktopImage}
              alt={alt}
              height={600}
              width={800}
              quality={100}
              className="h-[calc(100vh-2rem)] object-cover w-full hidden lg:block"
            />
            <Image
              src={files.MobileImage || files.desktopImage}
              alt={alt}
              height={400}
              width={500}
              quality={100}
              className="h-full object-cover w-full block lg:hidden"
            />
            <Watermark label={watermark} />
          </div>
        </div>
        <div className="w-full lg:w-[29%] text-white flex flex-col gap-y-7 md:gap-y-8 lg:gap-y-[6vh] pt-8 md:pt-10 lg:pt-8">
          <div className="flex justify-between items-center">
            <div ref={logoRef} className="inline-block overflow-hidden">
              <img
                src={files.logo}
                alt="project logo"
                className="w-15 md:w-20 lg:w-23 h-auto brightness-0 invert"
              />
            </div>
            <span
              ref={overviewLabelRef}
              className="font-ramillas font-normal text-base uppercase"
            >
              overview
            </span>
          </div>
          <h2
            ref={headingRef}
            className="font-ramillas text-2xl md:text-[26px] lg:text-[28px] uppercase font-medium tracking-[0.5px]"
          >
            {heading}
          </h2>
          <p
            ref={descRef}
            className="font-jost text-sm font-normal tracking-[0.5px] leading-[26px]"
          >
            {description}
          </p>
          <div
            ref={statsContainerRef}
            className="flex justify-between flex-wrap gap-y-8 lg:gap-y-11"
          >
            {list.map((item: MicroOverviewItem, index: number) => {
              return (
                <div
                  className="overview-stat-item w-[40%] md:w-[46%] lg:w-[40%]"
                  key={item.id}
                >
                  <span className="digit text-secondary font-jost text-3xl md:text-4xl lg:text-5xl font-medium">
                    {item.digit}
                  </span>
                  <span className="digit uppercase text-xs lg:text-sm ml-2">
                    {item.text}
                  </span>

                  {index < list.length - 2 && (
                    <div
                      className="mt-5 lg:mt-10 h-[1px] w-full"
                      style={{
                        backgroundImage:
                          "linear-gradient(90deg, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0) 100%)",
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
