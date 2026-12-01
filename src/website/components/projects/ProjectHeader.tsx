"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { CommonHeading } from "@/website/types/CommonTypes";
import { gsap, registerGSAP } from "@/website/utils/gsap";

export interface ProjectHeaderProps {
  heading: CommonHeading;
  description: string;
  files: {
    desktop: string;
  };
}

export default function ProjectHeader({
  heading,
  description,
  files,
}: ProjectHeaderProps) {
  const cursiveText = heading.cursive?.split(" ") || [];

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const leftSideRef = useRef<HTMLDivElement>(null);
  const rightSideRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGSAP();

    const ctx = gsap.context(() => {
      const container = containerRef.current;
      const imageEl = imageRef.current;
      const leftEl = leftSideRef.current;
      const rightEl = rightSideRef.current;

      if (!container || !imageEl || !leftEl || !rightEl) return;

      const leftChildren = Array.from(leftEl.children);
      const rightChildren = Array.from(rightEl.children);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });

      // 1. Image animation
      tl.fromTo(
        imageEl,
        {
          x: -60,
          y: 40,
          rotate: -12,
          scale: 0.85,
          opacity: 0,
        },
        {
          x: 0,
          y: 0,
          rotate: 0,
          scale: 1,
          opacity: 1,
          duration: 1.6,
          ease: "power3.out",
        },
      );

      // 2. Left side elements
      if (leftChildren.length > 0) {
        tl.fromTo(
          leftChildren,
          {
            clipPath: "inset(-30% 100% -30% -30%)",
          },
          {
            clipPath: "inset(-30% -30% -30% -30%)",
            duration: 1.3,
            stagger: 0.2,
            ease: "power3.out",
          },
          "-=0.3",
        );
      }

      // 3. Right side elements
      if (rightChildren.length > 0) {
        tl.fromTo(
          rightChildren,
          {
            opacity: 0,
            y: 50,
          },
          {
            y: 0,
            opacity: 1,
            duration: 1.3,
            stagger: 0.2,
            ease: "power3.out",
          },
          "-=0.2",
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="app-container-small">
      <div className="flex justify-between items-start relative">
        {/* Left Side */}
        <div
          ref={leftSideRef}
          className="left-side w-[35%] md:w-[38%] lg:w-[40%] md:pt-3 lg:pt-5"
        >
          <h2 className="font-ramillas text-base md:text-[30px] lg:text-[44px] leading-none text-primary font-light uppercase">
            {heading.main}
          </h2>
          <div className="text-secondary capitalize text-5xl md:text-[104px] lg:text-[154px] leading-none font-altesse text-right pt-8 md:pt-10 lg:pt-16">
            {cursiveText[0]}
          </div>
          <p className="hidden md:block md:pt-16 lg:pt-28 max-w-[390px] text-[#252824]/80 font-jost text-[13px] leading-normal md:leading-[20px] lg:leading-[22px]">
            {description}
          </p>
        </div>

        {/* Center Image */}
        <div
          ref={imageRef}
          className="center absolute top-0 left-0 right-0 mx-auto w-16 md:w-36 md:h-80 lg:w-48.75 lg:h-105.75 flex justify-center"
        >
          <Image
            src={files.desktop}
            alt={"Char Image"}
            height={400}
            width={200}
            className="w-full h-full object-contain"
          />
        </div>

        {/* Right Side */}
        <div
          ref={rightSideRef}
          className="right-side w-[35%] md:w-[40%] lg:w-[43%] pt-12 md:pt-20 lg:pt-32"
        >
          <div className="text-secondary capitalize text-5xl md:text-[104px] lg:text-[154px] leading-none font-altesse">
            {cursiveText[1]}
          </div>
          <h2 className="font-ramillas text-base md:text-[30px] lg:text-[44px] leading-none text-primary font-light uppercase text-right pt-4 md:pt-5 lg:pt-7 lg:-mr-7">
            {heading.sub}
          </h2>
        </div>
      </div>
      <p className="md:hidden block pt-10 text-[#252824] font-jost font-normal text-sm">
        {description}
      </p>
    </div>
  );
}
