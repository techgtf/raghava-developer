"use client";

import Image from "next/image";
import  { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, registerGSAP } from "@/website/utils/gsap";
import "./blogDetail.css";
import SectionBgVdo from "../common/SectionBgVdo";

export interface BlogDetailProps {
  content?: string;
  date?: string;
  subHeading?: string;
}

export default function BlogDetal({
  content,
  date,
  subHeading,
}: BlogDetailProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLSpanElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const leftCharRef = useRef<HTMLDivElement>(null);

  // Normalize raw HTML to clean up stray bullet characters inside <li> tags so styling is consistent
  const cleanHtmlContent = (content || "").replace(/<li>\s*[•·]\s*/gi, "<li>");

  useEffect(() => {
    registerGSAP();

    const ctx = gsap.context(() => {
      // 0. Animate Header (Date & Title)
      if (dateRef.current) {
        gsap.fromTo(
          dateRef.current,
          {
            opacity: 0,
            y: 20,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power2.out",
            scrollTrigger: {
              trigger: dateRef.current,
              start: "top 90%",
              toggleActions: "play none none reverse",
            },
          },
        );
      }

      if (titleRef.current) {
        gsap.fromTo(
          titleRef.current,
          {
            opacity: 0,
            y: 30,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: "power2.out",
            scrollTrigger: {
              trigger: titleRef.current,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          },
        );
      }

      // 1. Animate Sticky Elephant Character on scroll into view
      if (leftCharRef.current) {
        gsap.fromTo(
          leftCharRef.current,
          {
            opacity: 0,
            x: -60,
            clipPath: "inset(0% 0% 100% 0%)",
          },
          {
            opacity: 1,
            x: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: leftCharRef.current,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
            onComplete: () => {
              if (leftCharRef.current) {
                gsap.set(leftCharRef.current, { clearProps: "transform,clipPath" });
              }
            },
          },
        );
      }

      // 2. Animate Blog Content items (paragraphs, images, lists, etc.)
      if (contentRef.current) {
        const items = Array.from(contentRef.current.children) as HTMLElement[];
        if (items && items.length > 0) {
          items.forEach((item) => {
            gsap.fromTo(
              item,
              {
                opacity: 0,
                y: 30,
              },
              {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: item,
                  start: "top 88%",
                  //   once: true,
                },
              },
            );
          });
        }

        // Recalculate ScrollTrigger positions once embedded images finish loading
        const imgs = contentRef.current.querySelectorAll("img");
        imgs.forEach((img) => {
          if (img.complete) {
            ScrollTrigger.refresh();
          } else {
            img.addEventListener("load", () => ScrollTrigger.refresh(), {
              once: true,
            });
          }
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, [cleanHtmlContent]);

  return (
    <div ref={containerRef} className="relative pt-20 lg:pt-26 overflow-x-clip">
      <div
        aria-hidden
        className="absolute inset-0 top-[10%] opacity-16 pointer-events-none"
      >
        <div className="sticky top-0 flex justify-end mr-[-12%] lg:mr-[-7%]">
          <SectionBgVdo videoClassName="rotate-150" />
        </div>
      </div>
      <div className="app-container-small relative">
        <div className="detail-header">
          <span
            ref={dateRef}
            className="font-jost text-xs uppercase tracking-[1px] text-[#C89C50] mb-3 sm:mb-8 block font-medium"
          >
            {date}
          </span>
          <h2
            ref={titleRef}
            className="font-ramillas text-2xl lg:text-[1.8rem] uppercase text-primary font-light leading-snug  w-full lg:w-[70%]"
          >
            {subHeading}
          </h2>
        </div>

        <div className="blog-content pt-10 sm:pt-14 lg:pt-16 flex flex-col lg:flex-row items-start justify-between gap-10 lg:gap-14 xl:gap-20 relative">
          {/* Left Column: Sticky Elephant Character */}
          <div className="w-full lg:w-[30%] xl:w-[26%] shrink-0 lg:sticky lg:top-20 self-start pointer-events-none">
            <div
              ref={leftCharRef}
              className="relative w-full max-w-55 lg:max-w-71.25 mx-auto lg:mx-0"
            >
              <Image
                src="/insights/elephant.svg"
                alt="Elephant character illustration"
                width={295}
                height={540}
                priority
                quality={100}
                className="w-full h-auto object-contain select-none"
              />
            </div>
          </div>

          {/* Right Column: Parsed HTML Blog Content */}
          <div
            ref={contentRef}
            className="blog-detail-content"
            dangerouslySetInnerHTML={{ __html: cleanHtmlContent }}
          />
          {/* <div
            ref={contentRef}
            className="blog-detail-content-silg:order-lastde 
              flex-1 max-w-full lg:max-w-[60%] font-jost text-[14px] lg:text-base text-[#262626] leading-[1.75] lg:leading-[1.8] font-normal
              [&_p]:mb-6 sm:[&_p]:mb-7 [&_p]:text-[#262626]
             [&_img]:lg:max-w-[80%] [&_img]:h-auto [&_img]:my-8 [&_img]:object-cover [&_img]:block  [&_img]:rounded-none
              [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_a]:break-all hover:[&_a]:opacity-80 [&_a]:transition-opacity
              [&_ul]:my-6 sm:[&_ul]:my-8 [&_ul]:space-y-3 sm:[&_ul]:space-y-3.5 [&_ul]:list-none [&_ul]:pl-0
              [&_li]:relative [&_li]:pl-5 sm:[&_li]:pl-6 [&_li]:leading-[1.75]
              
              [&_li]:before:content-['·'] [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:top-0 [&_li]:before:text-xl [&_li]:before:leading-[1.4] [&_li]:before:font-bold [&_li]:before:text-black/80"
            dangerouslySetInnerHTML={{ __html: cleanHtmlContent }}
          /> */}
        </div>
      </div>
    </div>
  );
}
