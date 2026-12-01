"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger, registerGSAP } from "@/website/utils/gsap";
import Button from "@/website/components/common/Button";
import Watermark from "@/website/components/common/Watermark";
import { CommonHeading } from "@/website/types/CommonTypes";
import { BlogItem } from "@/website/types/Blogs";
import { ArrowRight } from "lucide-react";
import { getTrimmedText } from "@/website/utils/getTrimmedText";
import { formatBlogDate } from "@/website/utils/dateFormat";

export interface HomeBlogItem {
  files?: {
    desktop?: string;
    mobile?: string;
    bgImage?: string;
    blogImage?: string;
    mobileImage?: string;
    desktopImage?: string;
  };
  tag?: string;
  heading?: string | { tagLine?: string; main?: string; sub?: string };
  title?: string;
  dateAt?: string;
  shortDescription?: string;
  description?: {
    short?: string;
    subHeading?: string;
    mainDetails?: string;
  };
  slug?: string;
}

export interface HomeBlogsProps {
  heading?: CommonHeading;
  desc?: string;
  blogList?: (HomeBlogItem | BlogItem)[];
  className?: string;
}

function renderHeading(headingText: string) {
  if (headingText.includes(":")) {
    const colonIndex = headingText.indexOf(":");
    const line1 = headingText.slice(0, colonIndex + 1).trim();
    const line2 = headingText.slice(colonIndex + 1).trim();
    return (
      <>
        <span className="block">{line1}</span>
        <span className="block mt-1 2xl:mt-1.5">{line2}</span>
      </>
    );
  }
  return headingText;
}

export default function HomeBlogs({
  heading,
  desc,
  blogList = [],
  className = "",
}: HomeBlogsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const blogs = blogList && blogList.length > 0 ? blogList : [];
  const defaultFeatured =
    blogs[0]?.files?.bgImage ||
    blogs[0]?.files?.mobile ||
    blogs[0]?.files?.blogImage ||
    "";

  useEffect(() => {
    registerGSAP();
    const container = containerRef.current;
    const track = trackRef.current;
    if (!container || !track) return;

    const mm = gsap.matchMedia();

    // Tablet, Laptop & MacBook (>= 768px)
    mm.add("(min-width: 768px)", () => {
      const getScrollAmount = () => {
        const measured = track.scrollWidth - window.innerWidth;
        if (measured > 0) return measured;
        return Math.max(
          1,
          (blogs.length + 1) * (window.innerWidth * 0.85) - window.innerWidth,
        );
      };

      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: () => `+=${Math.max(getScrollAmount(), window.innerHeight * 2)}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      // 1. Master horizontal translation with smooth hold at start
      const HOLD_START = 0.08;
      const SCROLL_DURATION = 1.0 - HOLD_START;

      masterTl.to(
        track,
        {
          x: () => -getScrollAmount(),
          ease: "none",
          duration: SCROLL_DURATION,
        },
        HOLD_START,
      );

      // 2. Parallax wrapper glide & progressive blur
      const blogElements =
        container.querySelectorAll<HTMLElement>(".blog-item");
      const totalScroll = Math.max(1, getScrollAmount());

      // Zoom out first featured image when the section enters the viewport (top bottom -> top top)
      const firstFeaturedZoom = blogElements[0]?.querySelector<HTMLElement>(
        ".blog-featured-zoom",
      );

      if (firstFeaturedZoom) {
        gsap.fromTo(
          firstFeaturedZoom,
          {
            scale: 1.4,
            transformOrigin: "center center",
            force3D: true,
          },
          {
            scale: 1,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: container,
              start: "top bottom",
              end: "top top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      }

      blogElements.forEach((itemEl, idx) => {
        const contentWrapper = itemEl.querySelector<HTMLElement>(
          ".blog-content-wrapper",
        );
        const featuredZoom = itemEl.querySelector<HTMLElement>(
          ".blog-featured-zoom",
        );
        const blurredLayer = itemEl.querySelector<HTMLElement>(
          ".blog-blurred-layer",
        );
        const watermarkSharp = itemEl.querySelector<HTMLElement>(
          ".blog-watermark-sharp",
        );
        const watermarkBlurred = itemEl.querySelector<HTMLElement>(
          ".blog-watermark-blurred",
        );

        const dur =
          idx === 0
            ? 0.35
            : Math.min(
                0.32,
                (itemEl.offsetWidth / totalScroll) * SCROLL_DURATION,
              );

        const rawStart =
          idx === 0
            ? HOLD_START
            : HOLD_START +
              ((itemEl.offsetLeft - window.innerWidth * 0.98) / totalScroll) *
                SCROLL_DURATION;

        const start =
          idx === 0
            ? HOLD_START
            : Math.min(0.98 - dur, Math.max(HOLD_START, rawStart));

        if (contentWrapper) {
          masterTl.fromTo(
            contentWrapper,
            { x: "24vw" },
            { x: "-4vw", ease: "none", duration: dur },
            start,
          );
        }

        // Zoom out featured image for subsequent items on horizontal scroll
        if (featuredZoom && idx > 0) {
          masterTl.fromTo(
            featuredZoom,
            { scale: 1.2, transformOrigin: "center center" },
            {
              scale: 1,
              ease: "none",
              duration: dur,
              force3D: true,
            },
            start,
          );
        }

        // Cross-fade pre-blurred layer via opacity (100% GPU compositor friendly, zero scroll jank)
        const blurStart = start + dur * 0.52;
        const blurDuration = dur * 0.48;

        // Watermark follows the same blur cross-fade as the image
        if (watermarkSharp && watermarkBlurred) {
          masterTl.fromTo(
            watermarkSharp,
            { opacity: 1 },
            { opacity: 0, ease: "power2.inOut", duration: blurDuration },
            blurStart,
          );
          masterTl.fromTo(
            watermarkBlurred,
            { opacity: 0 },
            { opacity: 1, ease: "power2.inOut", duration: blurDuration },
            blurStart,
          );
        }

        if (blurredLayer) {
          masterTl.fromTo(
            blurredLayer,
            { opacity: 0 },
            {
              opacity: 1,
              ease: "power2.inOut",
              duration: blurDuration,
              force3D: true,
            },
            blurStart,
          );
        }
      });
    });

    // Mobile (< 768px)
    mm.add("(max-width: 767px)", () => {
      const getScrollAmount = () => {
        const measured = track.scrollWidth - window.innerWidth;
        if (measured > 0) return measured;
        return Math.max(
          1,
          (blogs.length + 1) * (window.innerWidth * 0.85) - window.innerWidth,
        );
      };

      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: () => `+=${Math.max(getScrollAmount(), window.innerHeight)}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      masterTl.to(track, {
        x: () => -getScrollAmount(),
        ease: "none",
        duration: 1,
      });
    });

    ScrollTrigger.sort();
    ScrollTrigger.refresh();

    const settleTimer = setTimeout(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }, 250);

    return () => {
      clearTimeout(settleTimer);
      mm.revert();
    };
  }, [blogs.length]);

  return (
    <section
      ref={containerRef}
      className={`relative w-full h-screen overflow-hidden bg-[#183c35] select-none ${className}`}
    >
      <div
        ref={trackRef}
        className="flex flex-nowrap h-full will-change-transform"
      >
        {/* Slide 0: Intro Panel (Left Content) */}
        <div className="w-screen md:w-[58vw] 2xl:w-[60vw] shrink-0 h-full flex flex-col justify-between p-6 sm:p-10 lg:p-14 2xl:p-16 relative bg-[#183c35] z-10">
          {/* Top Label */}
          <div className="pt-2 lg:pt-4">
            <span className="font-jost text-[16px] text-white uppercase font-light">
              BLOGS & INSIGHTS
            </span>
          </div>

          {/* Center Title & Description */}
          <div className="flex flex-col my-auto py-4 space-y-28 sm:max-w-[600px]">
            <div className="max-w-[70%] md:max-w-[85%] w-full md:pl-6 lg:pl-12">
              <h2 className="font-ramillas text-3xl md:text-[2.5rem] lg:text-[3.2rem] text-white tracking-wide uppercase leading-none font-normal whitespace-nowrap">
                {heading?.main || "BEYOND THE"}
              </h2>

              <h2 className="font-ramillas text-3xl md:text-[2.5rem] lg:text-[3.2rem] text-white tracking-wide uppercase leading-none font-normal text-right pt-3 md:pt-5 lg:pt-8">
                {heading?.sub || "ORDINARY"}
              </h2>

              <span className="font-altesse text-6xl md:text-[5.5rem] lg:text-[7.5rem] text-secondary leading-none capitalize pl-8 md:pl-0 text-right">
                {heading?.cursive || "Thought"}
              </span>
            </div>

            {/* Description Text */}
            {desc && (
              <p className="font-jost text-sm  text-white leading-relaxed max-w-[280px] lg:max-w-[340px] self-end mr-2 sm:mr-6 lg:mr-8 2xl:mr-6 font-normal">
                {desc}
              </p>
            )}
          </div>

          {/* Bottom Scroll Indicator */}
          <div className="pb-2 lg:pb-4">
            <Button label="SCROLL" showArrow iconInvert="invert-100" />
          </div>
        </div>

        {/* Blog Items: Featured image strip + unified content wrapper (small card + text) */}
        {blogs.map((item, index) => {
          const featuredImg =
            item.files?.bgImage ||
            item.files?.mobile ||
            item.files?.desktop ||
            defaultFeatured;
          const cardImg =
            item.files?.blogImage ||
            item.files?.mobile ||
            item.files?.desktop ||
            "/home/blogs/mobile.png";

          const headingText =
            typeof item.heading === "string"
              ? item.heading
              : typeof item.heading === "object" && item.heading?.main
                ? item.heading.main
                : "title" in item && item.title
                  ? item.title
                  : "";

          const shortDescText =
            ("shortDescription" in item && item.shortDescription) ||
            item.description?.short ||
            "";

          const dateText =
            formatBlogDate(item.dateAt) ||
            ("tag" in item && item.tag) ||
            (typeof item.heading === "object" && item.heading?.tagLine) ||
            "";

          return (
            <div
              key={item.slug || index}
              className="blog-item flex flex-col md:flex-row flex-nowrap shrink-0 w-screen md:w-auto h-full relative items-center justify-center md:justify-start px-6 md:px-0 bg-[#183c35]"
            >
              {/* 1. Featured Image Strip (Tablet: 60vh, Laptop & MacBook: Full-Height) */}
              <div className="blog-featured-wrap hidden md:block w-[42vw] 2xl:w-[40vw] md:h-[60vh] lg:h-full shrink-0 relative overflow-hidden bg-[#183c35]">
                {/* Zoomable Container (1.4 -> 1.0 on scroll) */}
                <div className="blog-featured-zoom w-full h-full relative will-change-transform">
                  {/* Base Sharp Image */}
                  <Image
                    src={featuredImg}
                    alt={headingText || "Blog Featured"}
                    fill
                    priority={index === 0}
                    sizes="(max-width: 1439px) 42vw, 40vw"
                    className="blog-featured-img object-cover object-center"
                  />

                  {/* Pre-blurred Layer (Fades in via opacity — 100% GPU compositor friendly, zero scroll jank) */}
                  <div className="blog-blurred-layer absolute -inset-[12px] w-[calc(100%+24px)] h-[calc(100%+24px)] opacity-0 pointer-events-none will-change-[opacity]">
                    <Image
                      src={featuredImg}
                      alt=""
                      fill
                      sizes="(max-width: 1439px) 42vw, 40vw"
                      className="object-cover object-center [filter:blur(5px)_brightness(0.95)]"
                    />
                    {/* Subtle Ambient Dim */}
                    <div className="absolute inset-0 bg-[#183c35]/30" />
                  </div>
                </div>
                {/* Outside the zoom container so it doesn't scale. Sharp + blurred copies cross-fade with the image blur. */}
                <div className="blog-watermark-sharp absolute inset-0 pointer-events-none">
                  <Watermark label="Stock Image" />
                </div>
                <div className="blog-watermark-blurred absolute inset-0 pointer-events-none opacity-0 [filter:blur(5px)_brightness(0.95)]">
                  <Watermark label="Stock Image" />
                </div>
              </div>

              {/* 2. Unified Content Wrapper: Small Image Card AND Card Content (Text) */}
              <div className="blog-content-wrapper relative z-20 shrink-0 w-full md:w-auto flex flex-col md:flex-row items-center justify-center md:justify-start md:-ml-[20vw] 2xl:-ml-[18vw] will-change-transform">
                {/* Small Image Card */}
                <div className="blog-card-wrap shrink-0 w-[88vw] sm:w-[55vw] md:w-[35vw] lg:w-[31vw] 2xl:w-[28vw] my-auto">
                  <div className="blog-card-inner aspect-[4/5] relative overflow-hidden bg-[#112a25]">
                    <Image
                      src={cardImg}
                      alt={headingText}
                      fill
                      sizes="(max-width: 767px) 88vw, (max-width: 1023px) 35vw, (max-width: 1439px) 31vw, 28vw"
                      className="object-cover object-center transition-transform duration-700"
                    />
                    <Watermark label="AI Generated" />
                  </div>
                </div>

                {/* Card Content (Text Info on the right of the small card) */}
                <div className="blog-info w-full md:w-[50vw] lg:w-[36vw] 2xl:w-[35vw] shrink-0 h-auto md:h-full flex flex-col justify-center items-center md:items-start text-center md:text-left pt-6 md:pt-0 md:pl-8 lg:pl-12 2xl:pl-16 md:pr-6 lg:pr-8 2xl:pr-12 relative z-10 bg-[#183c35]">
                  {dateText && (
                    <span className="font-jost text-[11px] lg:text-xs 2xl:text-[13px] tracking-[2px] text-secondary uppercase font-medium mb-3 lg:mb-4 2xl:mb-5">
                      {dateText}
                    </span>
                  )}

                  <h3 className="font-ramillas text-xl sm:text-2xl line-clamp-3 md:line-clamp-none md:text-[1.25rem] lg:text-[1.45rem] text-white tracking-[0.03em] uppercase leading-[1.3] lg:leading-[1.35] font-normal drop-shadow-sm max-w-md md:max-w-none">
                    {renderHeading(headingText)}
                  </h3>

                  <p className="font-jost text-xs lg:text-[13px] 2xl:text-sm text-white/75 leading-[1.65] mt-4 md:mt-6 lg:mt-10 max-w-[320px] md:max-w-[340px] lg:max-w-[350px] 2xl:max-w-[400px]">
                    {getTrimmedText({
                      text: shortDescText,
                      length: 15,
                    })}
                  </p>

                  <div className="mt-4 lg:mt-17">
                    <Button
                      href={"#"}
                      variant="white"
                      showUnderline={true}
                      wrapperClassName="group/btn"
                      underlineClassName=" h-[0.8px] !mt-2 group-hover/btn:!bg-secondary transition-colors"
                      arrowIcon={
                        <ArrowRight className="w-3.5 h-3.5 2xl:w-4 2xl:h-4 stroke-[1.5]" />
                      }
                      className="text-white hover:text-white group-hover/btn:text-secondary text-[11px] lg:text-xs 2xl:text-[13px] transition-colors"
                    >
                      READ MORE
                    </Button>
                  </div>
                </div>
              </div>

              {/* Gap before next blog item */}
              <div className="hidden md:block w-[5vw] 2xl:w-[6vw] shrink-0 h-full bg-[#183c35]" />
            </div>
          );
        })}

        {/* End Image Peek Strip (First blog image attached at the end so it matches attached UI reference and does not look blank) */}
        <div className="hidden md:block w-[16vw] 2xl:w-[20vw] self-center md:h-[60vh] lg:h-full shrink-0 relative overflow-hidden bg-[#183c35]">
          {defaultFeatured && (
            <Image
              src={defaultFeatured}
              alt="Next preview"
              fill
              sizes="(max-width: 1439px) 16vw, 20vw"
              className="object-cover object-left"
            />
          )}
        </div>
      </div>
    </section>
  );
}
