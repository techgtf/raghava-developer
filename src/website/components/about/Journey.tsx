"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Watermark from "@/website/components/common/Watermark";
import { registerGSAP, gsap } from "@/website/utils/gsap";

export interface JourneyItem {
  id?: string;
  year: string;
  yearSuffix?: string;
  date: string;
  title: string;
  description: string;
  image?: {
    src: string;
    alt: string;
  };
}

export interface JourneyHeading {
  line1: string;
  line2: string;
  cursive: string;
}

export interface JourneyData {
  heading: JourneyHeading;
  horseImage: {
    src: string;
    alt: string;
  };
  yearPrefix: string;
  items: JourneyItem[];
}

export interface JourneyProps {
  data: JourneyData;
}

export default function Journey({ data }: JourneyProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { heading, horseImage, yearPrefix, items } = data;

  useEffect(() => {
    registerGSAP();
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    // Non-negative inset() for Safari compatibility; padding on the heading
    // lines gives cursive swashes/ascenders/descenders room inside the box.
    const HEADING_HIDDEN = "inset(0% 100% 0% 0%)";
    const HEADING_VISIBLE = "inset(0% 0% 0% 0%)";

    // ---------------- DESKTOP (lg & above) ----------------
    mm.add(
      "(min-width: 1024px)",
      () => {
        gsap.set(".js-journey-heading-line", {
          clipPath: HEADING_HIDDEN,
          willChange: "clip-path",
        });

        gsap.set(".js-journey-horse", {
          x: -90,
          autoAlpha: 0,
          willChange: "transform, opacity",
        });

        gsap.set(".js-journey-right-slider", {
          y: "100vh",
          willChange: "transform",
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 72%",
            toggleActions: "play none none reverse",
            onLeaveBack: () => {
              gsap.set(".js-journey-right-slider", { y: "100vh" });
              gsap.set(".js-journey-horse", { x: -90, autoAlpha: 0 });
            },
          },
        });

        tl.to(
          ".js-journey-right-slider",
          {
            y: 0,
            duration: 2.1,
            ease: "power3.out",
            onComplete: () => {
              gsap.set(".js-journey-right-slider", { clearProps: "transform" });
            },
          },
          0,
        )
          .to(
            ".js-journey-heading-line",
            {
              clipPath: HEADING_VISIBLE,
              duration: 1.6,
              stagger: 0.22,
              ease: "power2.inOut",
              onComplete: () => {
                gsap.set(".js-journey-heading-line", {
                  clearProps: "clipPath,willChange",
                });
              },
            },
            0.2,
          )
          .to(
            ".js-journey-horse",
            {
              x: 0,
              autoAlpha: 1,
              duration: 1.9,
              ease: "power3.out",
            },
            0.3,
          );
      },
      section,
    );

    // ---------------- MOBILE / TABLET (< lg) ----------------
    mm.add(
      "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
      () => {
        // Header: heading wipe + horse fade, played once when header is visible
        gsap.set(".js-m-heading-line", { clipPath: HEADING_HIDDEN });
        gsap.set(".js-m-horse", { x: 24, autoAlpha: 0 });

        gsap
          .timeline({
            scrollTrigger: {
              trigger: ".js-m-header",
              start: "top 85%",
              once: true,
            },
          })
          .to(".js-m-heading-line", {
            clipPath: HEADING_VISIBLE,
            duration: 1.2,
            stagger: 0.18,
            ease: "power2.inOut",
            onComplete: () => {
              gsap.set(".js-m-heading-line", { clearProps: "clipPath" });
            },
          })
          .to(
            ".js-m-horse",
            { x: 0, autoAlpha: 1, duration: 1.2, ease: "power3.out" },
            0.2,
          );

        // Timeline items: simple fade-up as each one enters the viewport.
        // Nothing is translated by viewport height, so no layout overlap.
        gsap.utils.toArray<HTMLElement>(".js-m-item").forEach((el) => {
          gsap.fromTo(
            el,
            { autoAlpha: 0, y: 32 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.9,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: "top 90%",
                once: true,
              },
            },
          );
        });
      },
      section,
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-[#F5F0E7] text-primary select-none overflow-x-clip"
    >
      <div className="w-full app-container relative">
        {/* ================= DESKTOP LAYOUT (lg & above) ================= */}
        <div className="hidden lg:flex items-start relative [--pad:3.5rem] xl:[--pad:5rem]">
          {/* Left Column (Sticky): Heading + Horse */}
          <div className="lg:w-[30%] xl:w-[28%] lg:sticky lg:top-0 lg:h-screen flex flex-col justify-between pt-12 lg:pt-16 xl:pt-20 z-20 shrink-0 pointer-events-none">
            <div className="relative flex flex-col items-start pl-6 pointer-events-auto">
              <h2 className="js-journey-heading-line font-ramillas text-2xl lg:text-[28px] xl:text-[44px] uppercase text-[#252824] font-normal leading-none py-1.5 -my-1.5 px-2 -mx-2">
                {heading.line1}
              </h2>
              <span className="js-journey-heading-line font-ramillas text-2xl lg:text-[28px] xl:text-[44px] uppercase text-[#252824] font-normal leading-none ml-12 lg:ml-18 xl:ml-36 mt-2.5 whitespace-nowrap py-1.5 -my-1.5 px-2">
                {heading.line2}
              </span>
              <span className="js-journey-heading-line font-altesse text-6xl lg:text-[84px] xl:text-[136px] text-primary leading-none block -mt-8 lg:-mt-16 -mb-6 py-6 pl-8 pr-6 -ml-14 -mr-6 whitespace-nowrap">
                {heading.cursive}
              </span>
            </div>

            <div className="js-journey-horse relative w-[180px] lg:w-[220px] xl:w-[250px] aspect-[261/462] pointer-events-auto">
              <Image
                src={horseImage.src}
                alt={horseImage.alt}
                fill
                priority
                quality={100}
                sizes="(max-width: 1280px) 220px, 250px"
                className="object-contain object-bottom pb-4"
              />
            </div>
          </div>

          {/* Right Area Wrapper */}
          <div className="js-journey-right-slider flex-1 min-w-0 relative [--yr:222px]">
            {/* Sticky Top & Bottom Gradient Fades */}
            <div className="pointer-events-none sticky top-0 h-screen w-full z-30 flex flex-col justify-between -mb-[100vh]">
              <div
                className="w-full h-28 lg:h-36 xl:h-44"
                style={{
                  background:
                    "linear-gradient(360deg, rgba(245, 240, 231, 0) 0%, #F5F0E7 100%)",
                }}
              />
              <div
                className="w-full h-28 lg:h-36 xl:h-44"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(245, 240, 231, 0) 0%, #F5F0E7 100%)",
                }}
              />
            </div>

            <div className="flex items-start">
              {/* Sticky Year Prefix "20" */}
              <div
                className="lg:sticky lg:top-0 lg:h-screen shrink-0 z-20 pointer-events-none"
                style={{ width: "calc(var(--yr) * 1.05)" }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 text-right">
                  <span
                    className="font-jost font-light text-primary leading-none tracking-[2.23px] block"
                    style={{ fontSize: "var(--yr)" }}
                  >
                    {yearPrefix}
                  </span>
                </div>
              </div>

              {/* Scrolling suffix + cards */}
              <div className="flex-1 min-w-0 pt-[calc(50vh-var(--yr)/2)]">
                {items.map((item, index) => {
                  const isNewYear =
                    index > 0 && items[index - 1].year !== item.year;
                  const isSameYear =
                    index > 0 && items[index - 1].year === item.year;
                  const suffix =
                    item.yearSuffix !== undefined
                      ? item.yearSuffix
                      : isSameYear
                        ? ""
                        : item.year.slice(-2);

                  return (
                    <div key={index} className="w-full">
                      {isNewYear && (
                        <div
                          className="border-t border-[#252824] my-12 lg:my-16 xl:my-20"
                          style={{
                            marginRight:
                              "calc(-1 * ((100vw - min(100vw, 1536px)) / 2 + var(--pad)))",
                          }}
                        />
                      )}
                      {isSameYear && <div className="h-10 lg:h-14 xl:h-16" />}

                      <div
                        className="grid items-start"
                        style={{
                          gridTemplateColumns: "calc(var(--yr) * 1.05) 1fr",
                          columnGap: "calc(var(--yr) * 0.3)",
                          // Last row: tall enough that the sticky "20" releases
                          // exactly when this suffix sits beside it.
                          ...(index === items.length - 1 && {
                            minHeight: "calc(50vh + var(--yr) / 2)",
                          }),
                        }}
                      >
                        <div className="select-none">
                          {suffix ? (
                            <span
                              className="font-jost font-light text-primary leading-none tracking-[2.23px] block text-left"
                              style={{ fontSize: "var(--yr)" }}
                            >
                              {suffix}
                            </span>
                          ) : (
                            <div style={{ height: "calc(var(--yr) * 0.72)" }} />
                          )}
                        </div>

                        <div className="pt-2 lg:pt-3 xl:pt-4 flex flex-col items-start">
                          <span className="font-jost text-xs lg:text-[13px] tracking-[2px] uppercase text-secondary font-medium">
                            {item.date}
                          </span>

                          <h3 className="font-ramillas text-lg lg:text-xl uppercase text-[#252824] font-normal mt-3 lg:mt-4">
                            {item.title}
                          </h3>

                          <p className="font-jost text-xs lg:text-[13px] text-[#252824] font-light leading-normal lg:leading-5.5 mt-3 lg:mt-4 max-w-[420px]">
                            {item.description}
                          </p>

                          {item.image && (
                            <div className="relative w-full max-w-[520px] aspect-[16/9] mt-6 lg:mt-8 overflow-hidden">
                              <Image
                                src={item.image.src}
                                alt={item.image.alt}
                                fill
                                sizes="(max-width: 1280px) 400px, 520px"
                                className="object-cover"
                              />
                              <Watermark label="Artistic Impression" />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ================= MOBILE / TABLET LAYOUT (< lg) ================= */}
        <div className="block lg:hidden py-14 sm:py-20">
          {/* Header: heading left, horse right */}
          <div className="js-m-header flex items-end justify-between gap-4 pb-10 sm:pb-12 border-b border-primary">
            <div className="relative flex flex-col items-start min-w-0 select-none">
              <h2 className="js-m-heading-line font-ramillas text-[clamp(1.125rem,5.4vw,2.25rem)] uppercase text-[#252824] font-normal tracking-[0.04em] leading-none py-1.5 -my-1.5 px-2 -mx-2">
                {heading.line1}
              </h2>
              <span className="js-m-heading-line font-ramillas text-[clamp(1.125rem,5.4vw,2.25rem)] uppercase text-[#252824] font-normal tracking-[0.04em] leading-none ml-[calc(8vw-0.5rem)] sm:ml-14 mt-2 whitespace-nowrap py-1.5 -my-1.5 px-2">
                {heading.line2}
              </span>
              <span className="js-m-heading-line font-altesse text-[clamp(2.75rem,15vw,5rem)] text-primary leading-none block -mt-5 sm:-mt-6 -mb-4 py-4 px-4 -mx-4 whitespace-nowrap">
                {heading.cursive}
              </span>
            </div>

            <div className="js-m-horse relative w-[72px] min-[400px]:w-[92px] sm:w-[140px] aspect-[261/462] shrink-0 pointer-events-none select-none">
              <Image
                src={horseImage.src}
                alt={horseImage.alt}
                fill
                sizes="(max-width: 640px) 92px, 140px"
                className="object-contain object-bottom"
              />
            </div>
          </div>

          {/* Timeline Items */}
          <div className="pt-10 sm:pt-12">
            {items.map((item, index) => {
              const isNewYear =
                index > 0 && items[index - 1].year !== item.year;
              const isSameYear =
                index > 0 && items[index - 1].year === item.year;

              return (
                <div
                  key={index}
                  className={`js-m-item flex flex-col items-start ${
                    isSameYear
                      ? "mt-10 sm:mt-12"
                      : isNewYear
                        ? "mt-12 pt-12 sm:mt-16 sm:pt-16 border-t border-primary"
                        : ""
                  }`}
                >
                  {/* Full year only for the first entry of each year */}
                  {!isSameYear && (
                    <span className="font-jost font-light text-[clamp(3.5rem,18vw,5.5rem)] text-primary leading-none tracking-tight mb-5">
                      {item.year}
                    </span>
                  )}

                  <span className="font-jost text-xs sm:text-[13px] tracking-[0.2em] uppercase text-secondary font-medium">
                    {item.date}
                  </span>

                  <h3 className="font-ramillas text-xl sm:text-2xl uppercase text-[#252824] font-normal tracking-wide mt-3 leading-snug">
                    {item.title}
                  </h3>

                  <p className="font-jost text-sm sm:text-base text-[#252824] font-light leading-relaxed mt-3 max-w-[560px]">
                    {item.description}
                  </p>

                  {item.image && (
                    <div className="relative w-full aspect-[16/9] mt-6 overflow-hidden">
                      <Image
                        src={item.image.src}
                        alt={item.image.alt}
                        fill
                        sizes="(max-width: 640px) 100vw, 600px"
                        className="object-cover"
                      />
                      <Watermark label="Artistic Impression" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
