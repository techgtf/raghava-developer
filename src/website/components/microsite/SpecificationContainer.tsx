"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap, registerGSAP } from "@/website/utils/gsap";
import { stopLenis, startLenis } from "@/website/components/SmoothScroll";

export interface SpecificationChild {
  id: string;
  name: string;
}

export interface SpecificationChildItem {
  id: string;
  childId: string;
  title: string;
  description: string;
}

export interface SpecificationItem {
  id: string;
  category: string;
  parent: string;
  image: string;
  child: SpecificationChild[];
  childList: SpecificationChildItem[];
}

interface SpecificationContainerProps {
  data: SpecificationItem[];
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const isElementVisible = (el: HTMLElement) => el.getClientRects().length > 0;

function SpecDescription({
  description,
  isMobile = false,
}: {
  description: string;
  isMobile?: boolean;
}) {
  const lines = description
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length <= 1) {
    return (
      <p
        className={`spec-detail-desc font-jost font-light leading-relaxed max-w-2xl whitespace-pre-line ${
          isMobile
            ? "text-xs sm:text-sm text-white/75"
            : "text-xs md:text-sm text-white/70"
        }`}
      >
        {description}
      </p>
    );
  }

  const useTwoColumns = !isMobile && lines.length >= 6;

  return (
    <ul
      className={`spec-detail-desc font-jost font-light leading-relaxed ${
        isMobile
          ? "text-xs sm:text-sm text-white/75 space-y-2"
          : useTwoColumns
            ? "text-xs md:text-sm text-white/70 grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-2.5 max-w-4xl"
            : "text-xs md:text-sm text-white/70 space-y-2 max-w-3xl"
      }`}
    >
      {lines.map((line, idx) => {
        const colonIdx = line.indexOf(":");
        const hasLabel = colonIdx > 0 && colonIdx < 55;

        return (
          <li key={idx} className="whitespace-pre-line flex items-start gap-2.5">
            <span
              className="mt-2 h-1 w-1 rounded-full bg-secondary shrink-0"
              aria-hidden="true"
            />
            <span>
              {hasLabel ? (
                <>
                  <span className="text-white/95 font-normal">
                    {line.slice(0, colonIdx + 1)}
                  </span>
                  {line.slice(colonIdx + 1)}
                </>
              ) : (
                line
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function hideSpecItemsBeforeAnimate(
  items: HTMLElement[],
  emptyEl: HTMLElement[],
) {
  if (emptyEl.length) {
    gsap.set(emptyEl, { opacity: 0 });
  }
  items.forEach((itemEl) => {
    const title = itemEl.querySelector<HTMLElement>(".spec-detail-title");
    const desc = itemEl.querySelector<HTMLElement>(".spec-detail-desc");
    if (title || desc) {
      gsap.set([title, desc].filter(Boolean), { opacity: 0 });
    } else {
      gsap.set(itemEl, { opacity: 0 });
    }
  });
}

function animateSpecList(
  tl: gsap.core.Timeline,
  items: HTMLElement[],
  emptyEl: HTMLElement[],
  baseOffset: number,
  staggerStep: number,
  durationScale = 1,
) {
  if (items.length) {
    items.forEach((itemEl, idx) => {
      const title = itemEl.querySelector<HTMLElement>(".spec-detail-title");
      const desc = itemEl.querySelector<HTMLElement>(".spec-detail-desc");
      const itemStart = baseOffset + idx * staggerStep;

      if (title) {
        tl.fromTo(
          title,
          {
            opacity: 0,
            y: 20 * durationScale,
            clipPath: "inset(0% 0% 100% 0%)",
          },
          {
            opacity: 1,
            y: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.58 * durationScale,
            ease: "power3.out",
            clearProps: "transform,opacity,clipPath",
          },
          itemStart,
        );
      }

      if (desc) {
        tl.fromTo(
          desc,
          { opacity: 0, y: 14 * durationScale },
          {
            opacity: 1,
            y: 0,
            duration: 0.52 * durationScale,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
          itemStart + 0.055 * durationScale,
        );
      }

      if (!title && !desc) {
        tl.fromTo(
          itemEl,
          { opacity: 0, y: 18 * durationScale },
          {
            opacity: 1,
            y: 0,
            duration: 0.52 * durationScale,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
          itemStart,
        );
      }
    });
  } else if (emptyEl.length) {
    tl.fromTo(
      emptyEl,
      { opacity: 0, y: 14 * durationScale },
      {
        opacity: 1,
        y: 0,
        duration: 0.48 * durationScale,
        ease: "power2.out",
        clearProps: "transform,opacity",
      },
      baseOffset,
    );
  }
}

export default function SpecificationContainer({
  data = [],
}: SpecificationContainerProps) {
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [activeChildId, setActiveChildId] = useState<string>("");

  const sectionRef = useRef<HTMLElement>(null);
  const wasDetailOpenRef = useRef(false);
  const prevChildIdRef = useRef<string>("");
  const isClosingRef = useRef(false);
  const closeTlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    registerGSAP();

    if (!sectionRef.current || !data.length) return;

    const ctx = gsap.context(() => {
      // 1. Background image zoom animation
      gsap.utils.toArray<HTMLElement>(".spec-image-zoom").forEach((el) => {
        gsap.fromTo(
          el,
          { scale: 1.8 },
          {
            scale: 1,
            duration: 1.5,
            ease: "power2.out",
            clearProps: "scale",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              toggleActions: "play none none reverse",
              scrub: true,
            },
          },
        );
      });

      // 2. Bottom section reveal animation
      gsap.utils.toArray<HTMLElement>(".spec-bottom-reveal").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(0% 100% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.2,
            ease: "power2.out",
            clearProps: "clipPath",
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              toggleActions: "play none none reverse",
            },
          },
        );
      });

      // 3. Top section fade animation
      gsap.utils.toArray<HTMLElement>(".spec-top-fade").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: -12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power2.out",
            clearProps: "all",
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              toggleActions: "play none none reverse",
            },
          },
        );
      });

      // 4. Center button animation
      gsap.utils.toArray<HTMLElement>(".spec-btn-fade").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, scale: 0.8 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.8,
            ease: "back.out(1.4)",
            clearProps: "all",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          },
        );
      });
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [data.length]);

  const activeCategory = data[activeCategoryIndex] || data[0];
  const currentChildId = activeCategory?.child?.some(
    (c) => c.id === activeChildId,
  )
    ? activeChildId
    : activeCategory?.child?.[0]?.id || "";

  // Choreographed GSAP entrance when Detail View opens (runs before paint to prevent flash)
  useIsomorphicLayoutEffect(() => {
    const justOpened = isDetailOpen && !wasDetailOpenRef.current;
    wasDetailOpenRef.current = isDetailOpen;

    if (!isDetailOpen) {
      prevChildIdRef.current = "";
      return;
    }

    if (!justOpened || !sectionRef.current) return;

    prevChildIdRef.current = currentChildId;
    registerGSAP();

    const ctx = gsap.context(() => {
      const backBtns = gsap.utils
        .toArray<HTMLElement>(".spec-detail-back")
        .filter(isElementVisible);
      const pills = gsap.utils
        .toArray<HTMLElement>(".spec-detail-pill")
        .filter(isElementVisible);
      const items = gsap.utils
        .toArray<HTMLElement>(".spec-detail-item")
        .filter(isElementVisible);
      const emptyEl = gsap.utils
        .toArray<HTMLElement>(".spec-detail-empty")
        .filter(isElementVisible);

      // Prevent initial flash before the 0.22s card-expansion delay
      gsap.set([...backBtns, ...pills], { opacity: 0 });
      hideSpecItemsBeforeAnimate(items, emptyEl);

      const tl = gsap.timeline({ delay: 0.35 });

      if (backBtns.length) {
        tl.fromTo(
          backBtns,
          { opacity: 0, scale: 0.72, y: -10, rotate: -8 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            rotate: 0,
            duration: 0.55,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
          0,
        );
      }

      if (pills.length) {
        tl.fromTo(
          pills,
          { opacity: 0, y: 18, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            stagger: 0.055,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
          0.05,
        );
      }

      animateSpecList(tl, items, emptyEl, 0.16, 0.085, 1);
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [isDetailOpen, activeCategoryIndex, currentChildId]);

  // Snappy GSAP transition when switching child filter pills inside Detail View
  useIsomorphicLayoutEffect(() => {
    if (!isDetailOpen || !sectionRef.current) return;
    if (prevChildIdRef.current === currentChildId) return;

    prevChildIdRef.current = currentChildId;
    registerGSAP();

    const ctx = gsap.context(() => {
      const items = gsap.utils
        .toArray<HTMLElement>(".spec-detail-item")
        .filter(isElementVisible);
      const emptyEl = gsap.utils
        .toArray<HTMLElement>(".spec-detail-empty")
        .filter(isElementVisible);

      hideSpecItemsBeforeAnimate(items, emptyEl);

      const tl = gsap.timeline();
      animateSpecList(tl, items, emptyEl, 0, 0.065, 0.8);
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [currentChildId, isDetailOpen]);

  useEffect(() => {
    return () => {
      closeTlRef.current?.kill();
    };
  }, []);

  if (!data || data.length === 0) return null;

  const handleOpenDetail = (index: number) => {
    if (isClosingRef.current) return;
    setActiveCategoryIndex(index);
    const category = data[index];
    if (category?.child?.[0]) {
      setActiveChildId(category.child[0].id);
    }
    setIsDetailOpen(true);
  };

  const handleCloseDetail = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (isClosingRef.current || !isDetailOpen) return;

    if (!sectionRef.current) {
      setIsDetailOpen(false);
      return;
    }

    isClosingRef.current = true;
    registerGSAP();

    const root = sectionRef.current;
    const backBtns = Array.from(
      root.querySelectorAll<HTMLElement>(".spec-detail-back"),
    ).filter(isElementVisible);
    const pills = Array.from(
      root.querySelectorAll<HTMLElement>(".spec-detail-pill"),
    ).filter(isElementVisible);
    const items = Array.from(
      root.querySelectorAll<HTMLElement>(".spec-detail-item"),
    ).filter(isElementVisible);
    const emptyEl = Array.from(
      root.querySelectorAll<HTMLElement>(".spec-detail-empty"),
    ).filter(isElementVisible);
    const itemTitles = items
      .map((el) => el.querySelector<HTMLElement>(".spec-detail-title"))
      .filter((el): el is HTMLElement => Boolean(el));
    const itemDescs = items
      .map((el) => el.querySelector<HTMLElement>(".spec-detail-desc"))
      .filter((el): el is HTMLElement => Boolean(el));

    gsap.killTweensOf([
      ...backBtns,
      ...pills,
      ...items,
      ...itemTitles,
      ...itemDescs,
      ...emptyEl,
    ]);

    const finishClose = () => {
      closeTlRef.current = null;
      isClosingRef.current = false;
      setIsDetailOpen(false);
    };

    const tl = gsap.timeline({ onComplete: finishClose });
    closeTlRef.current = tl;

    if (items.length) {
      tl.to(
        [...items].reverse(),
        {
          opacity: 0,
          y: 12,
          duration: 0.2,
          stagger: 0.03,
          ease: "power2.in",
        },
        0,
      );
    } else if (emptyEl.length) {
      tl.to(
        emptyEl,
        {
          opacity: 0,
          y: 10,
          duration: 0.18,
          ease: "power2.in",
        },
        0,
      );
    }

    if (pills.length) {
      tl.to(
        pills,
        {
          opacity: 0,
          y: 10,
          scale: 0.94,
          duration: 0.22,
          stagger: { each: 0.025, from: "end" },
          ease: "power2.in",
        },
        0.05,
      );
    }

    if (backBtns.length) {
      tl.to(
        backBtns,
        {
          opacity: 0,
          scale: 0.75,
          rotate: -8,
          duration: 0.22,
          ease: "power2.in",
        },
        0.06,
      );
    }

    if (tl.totalDuration() === 0) {
      finishClose();
    }
  };

  const columnSharePercent = `${100 / data.length}%`;

  return (
    <div className="relative w-full">
      <section
        ref={sectionRef}
        className="relative w-full h-[800px] md:h-[680px] lg:h-screen pb-10 md:pb-0 overflow-hidden bg-primary text-white select-none"
      >
        {/* ============================================================== */}
        {/* DESKTOP & TABLET VIEW (md & lg) - Smooth 25% -> 100% Expansion */}
        {/* ============================================================== */}
        <div className="hidden md:flex flex-row h-full lg:h-screen w-full border-t border-b border-white/10 overflow-hidden">
          {data.map((item, index) => {
            const isActive = index === activeCategoryIndex;

            // Mathematical interpolation between exactly 25% and 100%
            const targetWidth = isDetailOpen
              ? isActive
                ? "100%"
                : "0%"
              : columnSharePercent;

            const activeSpecs = item.childList.filter(
              (c) => c.childId === currentChildId,
            );

            return (
              <div
                key={item.id}
                onMouseEnter={() =>
                  !isDetailOpen && setActiveCategoryIndex(index)
                }
                onClick={() => {
                  if (!isDetailOpen) {
                    if (isActive) {
                      handleOpenDetail(index);
                    } else {
                      setActiveCategoryIndex(index);
                    }
                  }
                }}
                className={`relative h-full flex-none overflow-hidden cursor-pointer transition-[width] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] ${
                  !isDetailOpen && !isActive && index < data.length - 1
                    ? "border-r border-white/65"
                    : "border-r-0"
                }`}
                style={{ width: targetWidth }}
              >
                {/* 1. Background Image with Smooth Scaling */}
                <div className="absolute inset-0 z-0 overflow-hidden">
                  <div className="spec-image-zoom w-full h-full relative">
                    <Image
                      src={item.image}
                      alt={item.parent}
                      fill
                      priority={index === 0}
                      className={`object-cover object-center transition-all duration-1000 ease-out ${
                        isDetailOpen && isActive
                          ? "scale-105 blur-[2px]"
                          : isActive
                            ? "scale-100 filter brightness-100"
                            : "scale-110 filter brightness-90"
                      }`}
                    />
                  </div>
                  {/* Subtle dark gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/15 to-black/70 z-[1]" />
                </div>

                {/* 2. Solid Primary Green Overlay (Wipes away on hover/active) */}
                <div
                  className="absolute inset-0 z-[2] bg-primary transition-[clip-path] duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] pointer-events-none"
                  style={{
                    clipPath:
                      isActive || (isDetailOpen && isActive)
                        ? "polygon(0 0, 100% 0, 100% 0%, 0 0%)"
                        : "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
                  }}
                />

                {/* 3. Dark Tint / Blur Overlay for Expanded Detail View */}
                <div
                  className={`absolute inset-0 z-[3] bg-black/45 backdrop-blur-xl transition-opacity duration-700 pointer-events-none ${
                    isDetailOpen && isActive ? "opacity-100" : "opacity-0"
                  }`}
                />

                {/* Inner Content Container */}
                <div className="relative w-full h-full flex flex-col justify-between p-6 md:p-5 lg:p-14 overflow-hidden">
                  {/* ========================================================= */}
                  {/* Top Bar: Always Single, Clean Top Row                     */}
                  {/* ========================================================= */}
                  <div className="relative z-30 shrink-0 flex items-center justify-between w-full">
                    <div className="spec-top-fade">
                      {isActive || isDetailOpen ? (
                        <span className="text-[14px] md:text-[12px] lg:text-[16px] font-ramillas uppercase text-white font-normal tracking-wider">
                          SPECIFICATIONS
                        </span>
                      ) : (
                        <span className="text-[11px] md:text-[12px] lg:text-[16px] font-ramillas uppercase text-white font-normal">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      )}
                    </div>

                    {/* Circular GO BACK Button (ONLY when detail view is open on active card) */}
                    {isDetailOpen && isActive && (
                      <button
                        type="button"
                        onClick={handleCloseDetail}
                        className="spec-detail-back w-12 h-12 md:w-14 md:h-14 rounded-full border border-white/50 flex flex-col items-center justify-center text-center p-1 text-white hover:border-white hover:bg-white/10 hover:scale-105 transition-colors duration-300 backdrop-blur-sm cursor-pointer shadow-lg"
                        aria-label="Go Back"
                      >
                        <span className="text-[8px] md:text-[9px] uppercase tracking-wider font-jost font-medium text-white leading-tight">
                          GO
                        </span>
                        <span className="text-[8px] md:text-[9px] uppercase tracking-wider font-jost font-medium text-white leading-tight">
                          BACK
                        </span>
                      </button>
                    )}
                  </div>

                  {/* ========================================================= */}
                  {/* Center Section: VIEW DETAILS Button (ONLY in Overview)    */}
                  {/* ========================================================= */}
                  <div className="spec-btn-fade absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex items-center justify-center pointer-events-none">
                    <button
                      type="button"
                      tabIndex={!isDetailOpen && isActive ? 0 : -1}
                      aria-hidden={isDetailOpen || !isActive}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isDetailOpen && isActive) {
                          handleOpenDetail(index);
                        }
                      }}
                      className={`w-16 h-16 lg:w-18 lg:h-18 rounded-full border border-white flex flex-col items-center justify-center text-center p-2 text-white backdrop-blur-sm transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        !isDetailOpen && isActive
                          ? "opacity-100 scale-100 pointer-events-auto cursor-pointer hover:scale-105 hover:bg-white/10"
                          : "opacity-0 scale-75 pointer-events-none"
                      }`}
                      aria-label="View Details"
                    >
                      <span className="text-[9px] lg:text-[13px] uppercase font-jost font-normal text-white leading-5">
                        VIEW
                      </span>
                      <span className="text-[9px] lg:text-[13px] uppercase font-jost font-normal text-white leading-5">
                        DETAILS
                      </span>
                    </button>
                  </div>

                  {/* ========================================================= */}
                  {/* Center Section: Detail Content (ONLY in Detail View)      */}
                  {/* ========================================================= */}
                  {isDetailOpen && isActive && (
                    <div
                      data-lenis-prevent
                      className="relative z-20 flex-1 min-h-0 overflow-y-auto flex flex-col my-3 md:my-5 pr-2 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.25)_transparent]"
                    >
                      <div className="my-auto max-w-4xl animate-fadeIn py-1">
                        {/* Child Filter Pills */}
                        <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-6 md:mb-8">
                          {item.child.map((childTab) => {
                            const isSelected = childTab.id === currentChildId;

                            return (
                              <button
                                key={childTab.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveChildId(childTab.id);
                                }}
                                className={`spec-detail-pill text-xs md:text-sm font-jost px-4 md:px-5 py-1.5 md:py-2 rounded-full transition-colors duration-300 font-normal cursor-pointer ${
                                  isSelected
                                    ? "bg-white text-black shadow-md font-medium"
                                    : "border border-white/30 text-white/70 hover:border-white/60 hover:text-white bg-black/20 backdrop-blur-sm"
                                }`}
                              >
                                {childTab.name}
                              </button>
                            );
                          })}
                        </div>

                        {/* Details List */}
                        <div className="space-y-6 md:space-y-8 min-h-[140px]">
                          {activeSpecs.length > 0 ? (
                            activeSpecs.map((spec) => (
                              <div key={spec.id} className="spec-detail-item">
                                <h4 className="spec-detail-title font-jost text-base md:text-lg text-white font-normal mb-2 tracking-wide">
                                  {spec.title}
                                </h4>
                                <SpecDescription description={spec.description} />
                              </div>
                            ))
                          ) : (
                            <div className="spec-detail-empty text-white/50 text-sm font-jost font-light">
                              Specification details coming soon.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* Bottom Section: Category Subtitle & Serif Title            */}
                  {/* ========================================================= */}
                  <div className="spec-bottom-reveal relative z-20 shrink-0 mt-auto">
                    <p className="text-[12px] md:text-[11px] lg:text-[13px] text-secondary font-jost uppercase tracking-[2px] font-medium mb-1.5 transition-colors duration-300">
                      {item.category}
                    </p>
                    <h3 className="font-ramillas text-2xl md:text-xl lg:text-[34px] text-white font-normal leading-snug tracking-wide">
                      {item.parent}
                    </h3>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ============================================================== */}
        {/* MOBILE VIEW (< md) - Responsive Interactive Accordion          */}
        {/* ============================================================== */}
        <div className="flex md:hidden flex-col h-full w-full border-t border-b border-white/10 overflow-hidden">
          {data.map((item, index) => {
            const isActive = index === activeCategoryIndex;

            const inactiveHeightPercent = `${(100 - 55) / (data.length - 1)}%`;
            const targetHeight = isDetailOpen
              ? isActive
                ? "100%"
                : "0%"
              : isActive
                ? "55%"
                : inactiveHeightPercent;

            const activeSpecs = item.childList.filter(
              (c) => c.childId === currentChildId,
            );

            return (
              <div
                key={item.id}
                onClick={() => {
                  if (!isDetailOpen) {
                    if (isActive) {
                      handleOpenDetail(index);
                    } else {
                      setActiveCategoryIndex(index);
                    }
                  }
                }}
                className={`relative w-full flex-none overflow-hidden cursor-pointer transition-[height] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] ${
                  !isDetailOpen && index < data.length - 1
                    ? "border-b border-white/30"
                    : ""
                }`}
                style={{ height: targetHeight }}
              >
                {/* 1. Background Image Container */}
                <div className="absolute inset-0 z-0 overflow-hidden">
                  <div className="spec-image-zoom w-full h-full relative">
                    <Image
                      src={item.image}
                      alt={item.parent}
                      fill
                      priority={index === 0}
                      className={`object-cover object-center transition-all duration-1000 ease-out ${
                        isDetailOpen && isActive
                          ? "scale-105 blur-md"
                          : isActive
                            ? "scale-100 filter brightness-100"
                            : "scale-110 filter brightness-90"
                      }`}
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-black/80 z-[1]" />
                </div>

                {/* 2. Solid Primary Green Overlay */}
                <div
                  className="absolute inset-0 z-[2] bg-primary transition-[clip-path] duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] pointer-events-none"
                  style={{
                    clipPath:
                      isActive || (isDetailOpen && isActive)
                        ? "polygon(0 0, 100% 0, 100% 0%, 0 0%)"
                        : "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
                  }}
                />

                {/* 3. Dark Tint / Blur Overlay for Detail View */}
                <div
                  className={`absolute inset-0 z-[3] bg-black/50 backdrop-blur-sm transition-opacity duration-700 pointer-events-none ${
                    isDetailOpen && isActive ? "opacity-100" : "opacity-0"
                  }`}
                />

                {/* Mobile Content Container */}
                <div className="relative w-full h-full flex flex-col justify-between p-5 overflow-hidden">
                  {/* Top Bar: Always Single, Clean Top Row */}
                  <div className="relative z-30 shrink-0 flex items-center justify-between w-full">
                    <div className="spec-top-fade">
                      <span className="text-[12px] font-ramillas uppercase text-white font-normal tracking-wider">
                        SPECIFICATIONS
                      </span>
                    </div>

                    {/* Right side: Counter on overview, GO BACK on detail */}
                    {isDetailOpen && isActive ? (
                      <button
                        type="button"
                        onClick={handleCloseDetail}
                        className="spec-detail-back w-11 h-11 rounded-full border border-white/50 flex flex-col items-center justify-center text-center p-1 text-white hover:border-white transition-colors duration-300 backdrop-blur-sm cursor-pointer shadow-lg"
                        aria-label="Go Back"
                      >
                        <span className="text-[8px] uppercase font-jost font-medium text-white leading-tight">
                          GO
                        </span>
                        <span className="text-[8px] uppercase font-jost font-medium text-white leading-tight">
                          BACK
                        </span>
                      </button>
                    ) : (
                      <span className="text-[11px] font-jost text-white/60 tracking-widest">
                        {String(index + 1).padStart(2, "0")} /{" "}
                        {String(data.length).padStart(2, "0")}
                      </span>
                    )}
                  </div>

                  {/* Overview: Center VIEW DETAILS Button (ONLY when detail is closed) */}
                  <div className="spec-btn-fade absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex items-center justify-center pointer-events-none">
                    <button
                      type="button"
                      tabIndex={!isDetailOpen && isActive ? 0 : -1}
                      aria-hidden={isDetailOpen || !isActive}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isDetailOpen && isActive) {
                          handleOpenDetail(index);
                        }
                      }}
                      className={`w-14 h-14 rounded-full border border-white flex flex-col items-center justify-center text-center p-2 text-white backdrop-blur-sm bg-black/20 shadow-lg transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        !isDetailOpen && isActive
                          ? "opacity-100 scale-100 pointer-events-auto cursor-pointer hover:scale-105 active:scale-95"
                          : "opacity-0 scale-75 pointer-events-none"
                      }`}
                      aria-label="View Details"
                    >
                      <span className="text-[8px] uppercase font-jost font-normal text-white leading-tight">
                        VIEW
                      </span>
                      <span className="text-[8px] uppercase font-jost font-normal text-white leading-tight">
                        DETAILS
                      </span>
                    </button>
                  </div>

                  {/* Detail View: Pills & Details (ONLY when detail is open) */}
                  {isDetailOpen && isActive && (
                    <div
                      data-lenis-prevent
                      className="relative z-20 flex-1 min-h-0 overflow-y-auto flex flex-col my-3 pr-1 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.25)_transparent]"
                    >
                      <div className="my-auto py-1 flex flex-col">
                        {/* Child Filter Pills */}
                        <div className="flex flex-wrap items-center gap-2 mb-4">
                          {item.child.map((childTab) => {
                            const isSelected = childTab.id === currentChildId;
                            return (
                              <button
                                key={childTab.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveChildId(childTab.id);
                                }}
                                className={`spec-detail-pill text-xs font-jost px-3.5 py-1.5 rounded-full transition-colors duration-300 ${
                                  isSelected
                                    ? "bg-white text-black font-medium shadow-sm"
                                    : "border border-white/30 text-white/70 bg-black/25 active:bg-white/20"
                                }`}
                              >
                                {childTab.name}
                              </button>
                            );
                          })}
                        </div>

                        {/* Details List */}
                        <div className="space-y-4">
                          {activeSpecs.length > 0 ? (
                            activeSpecs.map((spec) => (
                              <div key={spec.id} className="spec-detail-item">
                                <h4 className="spec-detail-title font-jost text-base text-white font-normal mb-1.5">
                                  {spec.title}
                                </h4>
                                <SpecDescription
                                  description={spec.description}
                                  isMobile
                                />
                              </div>
                            ))
                          ) : (
                            <div className="spec-detail-empty text-white/50 text-xs sm:text-sm font-jost font-light">
                              Specification details coming soon.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Bottom Section */}
                  {!isDetailOpen && !isActive ? (
                    /* Inactive Collapsed Card Content */
                    <div className="spec-bottom-reveal relative z-10 shrink-0 w-full flex items-center justify-between pt-2">
                      <div className="flex items-center gap-3">
                        <span className="font-ramillas text-xs text-white/50 tracking-wider">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <p className="text-[10px] text-secondary font-jost uppercase tracking-[1.5px] font-medium">
                            {item.category}
                          </p>
                          <h4 className="font-ramillas text-base text-white/95 font-normal leading-tight">
                            {item.parent}
                          </h4>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Active Card Bottom Section (both overview and detail) */
                    <div className="spec-bottom-reveal relative z-20 shrink-0 mt-auto pt-3">
                      <p className="text-[11px] text-secondary font-jost uppercase tracking-[2px] font-medium mb-1">
                        {item.category}
                      </p>
                      <h3 className="font-ramillas text-2xl text-white font-normal leading-snug tracking-wide">
                        {item.parent}
                      </h3>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
