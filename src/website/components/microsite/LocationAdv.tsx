"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import { GrLinkNext } from "react-icons/gr";
import { IoChevronUpOutline, IoChevronDownOutline } from "react-icons/io5";
import { gsap, registerGSAP, ScrollTrigger } from "@/website/utils/gsap";
import useZoomOut from "@/website/hooks/useZoomOut";
import useClip from "@/website/hooks/useClip";

export interface LocationAdvItem {
  title: string;
  distance: string;
  distanceType: string;
}

export interface LocationAdvCategory {
  category: string;
  items: LocationAdvItem[];
}

export interface LocationAdvProps {
  sectionLabel?: string;
  heading: {
    main: string;
    sub: string;
    cursive: string;
  };
  list?: LocationAdvItem[];
  categories?: LocationAdvCategory[];
  mapImageDesktop?: string;
  mapImageMobile?: string;
  mapLink?: string;
  mapLinkText?: string;
}

const INITIAL_OPEN_INDEX = 0;
// Stable default: a fresh `[]` each render would re-run the GSAP setup effect
// on every state change (killing the accordion animation and rebuilding the pin).
const EMPTY_LIST: LocationAdvItem[] = [];

export default function LocationAdv({
  sectionLabel = "LOCATION ADVANTAGES",
  heading,
  list = EMPTY_LIST,
  categories,
  mapImageDesktop = "/microsite/iris/location/desktop.webp",
  mapImageMobile = "/microsite/iris/location/mobile.webp",
  mapLink = "https://www.google.com/maps/search/?api=1&query=Raghava+IRIS+Raidurgam+Hyderabad",
  mapLinkText = "OPEN IN GOOGLE MAPS",
}: LocationAdvProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const listViewportRef = useRef<HTMLDivElement>(null);
  const listTrackRef = useRef<HTMLDivElement>(null);
  const progressThumbRef = useRef<HTMLDivElement>(null);
  const pinSTRef = useRef<ScrollTrigger | null>(null);
  const pinTlRef = useRef<gsap.core.Timeline | null>(null);
  const categoryRefs = useRef<(HTMLDivElement | null)[]>([]);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const toggleTlRef = useRef<gsap.core.Timeline | null>(null);

  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(
    INITIAL_OPEN_INDEX,
  );

  // Desktop Map Background Zoom Out Effect
  const { imageRef: desktopMapRef } = useZoomOut<HTMLElement, HTMLDivElement>({
    triggerRef: sectionRef,
    initialScale: 1.6,
    finalScale: 1,
    start: "top bottom",
    end: "top top",
    scrub: true,
  });

  // Mobile Map Zoom Out Effect
  const { containerRef: mobileMapContainerRef, imageRef: mobileMapRef } =
    useZoomOut<HTMLDivElement, HTMLDivElement>({
      initialScale: 1.5,
      finalScale: 1,
      start: "top bottom",
      end: "center center",
      scrub: true,
    });

  // Header: Left-to-Right Clip-Path Reveal (triggered on sectionRef so it completes before pin)
  useClip<HTMLElement, HTMLDivElement>({
    triggerRef: sectionRef,
    targetRef: headerRef,
    preset: "left-to-right",
    initialClip: "inset(-25% 100% -25% -10%)",
    finalClip: "inset(-25% -25% -25% -10%)",
    start: "top 85%",
    end: "top 25%",
    scrub: true,
  });

  const hasCategories = Boolean(categories && categories.length > 0);
  const hasOverflow = hasCategories || list.length > 5;

  const updateScrollIndicators = useCallback(() => {
    const el = listViewportRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setCanScrollUp(false);
      setCanScrollDown(false);
      return;
    }
    setCanScrollUp(el.scrollTop > 8);
    setCanScrollDown(el.scrollTop < maxScroll - 8);
  }, []);

  useEffect(() => {
    registerGSAP();

    let mm: gsap.MatchMedia | undefined;
    let cancelled = false;

    document.fonts.ready.then(() => {
      if (cancelled || !sectionRef.current) return;

      mm = gsap.matchMedia();

      // Desktop: Pinned scrub scroll (active ONLY on >= 1024px)
      mm.add("(min-width: 1024px)", () => {
        if (listTrackRef.current && listViewportRef.current && hasOverflow) {
          const track = listTrackRef.current;
          const viewport = listViewportRef.current;

          const getScrollDistance = () => {
            const trackHeight = track.scrollHeight ?? 0;
            const viewportHeight = viewport.clientHeight ?? 0;
            return Math.max(0, trackHeight - viewportHeight);
          };

          const dist = getScrollDistance();
          if (dist > 10 || hasCategories) {
            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top top",
                end: () =>
                  `+=${Math.max(getScrollDistance() * 2.8, window.innerHeight * 0.9)}`,
                pin: true,
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            });

            pinSTRef.current = tl.scrollTrigger ?? null;
            pinTlRef.current = tl;

            // Smoothly scrub the list track upward on desktop.
            // fromTo so a refresh after an accordion toggle never re-records a
            // non-zero start value.
            tl.fromTo(
              track,
              { y: 0 },
              {
                y: () => -getScrollDistance(),
                ease: "none",
                immediateRender: false,
              },
            );

            // Scrub the scroll indicator thumb alongside
            if (progressThumbRef.current) {
              tl.fromTo(
                progressThumbRef.current,
                { scaleY: 0 },
                {
                  scaleY: 1,
                  ease: "none",
                  immediateRender: false,
                },
                0,
              );
            }
          }
        }
      });

      // Staggered slide-in animation for list items (both desktop & mobile)
      mm.add("(min-width: 0px)", () => {
        if (listTrackRef.current) {
          const items =
            listTrackRef.current.querySelectorAll(".location-adv-item");
          if (items.length > 0) {
            gsap.fromTo(
              items,
              { y: 24, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.55,
                stagger: 0.06,
                ease: "power2.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: sectionRef.current,
                  start: "top 75%",
                  once: true,
                },
              },
            );
          }
        }
      });

      // Mobile: Clear any desktop transforms when switching breakpoints
      mm.add("(max-width: 1023px)", () => {
        if (listTrackRef.current) {
          gsap.set(listTrackRef.current, { clearProps: "transform" });
        }
      });

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
      if (typeof window !== "undefined") {
        window.lenisInstance?.resize();
      }

      updateScrollIndicators();
    });

    return () => {
      cancelled = true;
      pinSTRef.current = null;
      pinTlRef.current = null;
      mm?.revert();
    };
  }, [list, categories, hasCategories, hasOverflow, updateScrollIndicators]);

  // Kill any in-flight accordion animation on unmount only
  useEffect(() => () => void toggleTlRef.current?.kill(), []);

  // Accordion open/close: one GSAP timeline animates the panel heights AND the
  // list position together, so the clicked heading glides into place in a single
  // motion instead of "expand → pause → jump/scroll".
  const toggleCategory = (index: number) => {
    const prev = openIndex;
    const next = prev === index ? null : index;
    setOpenIndex(next);

    const track = listTrackRef.current;
    const viewport = listViewportRef.current;
    if (!track || !viewport) return;

    // Finish any in-flight toggle instantly so measurements are stable
    toggleTlRef.current?.progress(1).kill();

    const closing = prev !== null ? panelRefs.current[prev] : null;
    const opening = next !== null ? panelRefs.current[next] : null;
    const anchor = categoryRefs.current[index];

    const isPinned = window.innerWidth >= 1024 && !!pinSTRef.current;
    // Let any running scrub smoothing settle so we start from the real position
    if (isPinned) pinSTRef.current?.getTween()?.progress(1);

    const currentOffset = isPinned
      ? -(Number(gsap.getProperty(track, "y")) || 0)
      : viewport.scrollTop;

    // Measure the final layout synchronously (no paint happens in between)
    const closingFrom = closing?.offsetHeight ?? 0;
    if (closing) closing.style.height = "0px";
    if (opening) opening.style.height = "auto";
    const openingTo = opening?.offsetHeight ?? 0;
    const anchorTop = anchor
      ? anchor.getBoundingClientRect().top - track.getBoundingClientRect().top
      : 0;
    const anchorHeight = anchor?.offsetHeight ?? 0;
    const finalMax = Math.max(
      0,
      (isPinned ? track.scrollHeight : viewport.scrollHeight) -
        viewport.clientHeight,
    );
    if (closing) closing.style.height = `${closingFrom}px`;
    if (opening) opening.style.height = "0px";

    // Move the list only as much as needed: keep the current position unless the
    // opened panel would spill below the viewport (then scroll just enough to show
    // it, without pushing its heading out of the top). Clamp so no empty gap.
    const viewH = viewport.clientHeight;
    let desired = Math.min(currentOffset, anchorTop); // heading always visible
    if (next !== null) {
      const panelBottom = anchorTop + anchorHeight;
      if (panelBottom > desired + viewH) {
        desired = Math.min(anchorTop, panelBottom - viewH);
      }
    }
    const desiredOffset = Math.max(0, Math.min(desired, finalMax));

    const duration = 0.8;
    const ease = "power2.inOut";
    const tl = gsap.timeline({
      onComplete: () => {
        if (opening) opening.style.height = "auto";
        toggleTlRef.current = null;

        ScrollTrigger.refresh();
        window.lenisInstance?.resize();

        // Re-sync the pinned scrub with where we animated the list to, so the
        // new pin length doesn't make the list snap.
        const st = pinSTRef.current;
        if (isPinned && st && pinTlRef.current) {
          const progress = finalMax > 0 ? desiredOffset / finalMax : 0;
          const targetScroll = st.start + (st.end - st.start) * progress;
          pinTlRef.current.progress(progress);
          if (window.lenisInstance) {
            window.lenisInstance.scrollTo(targetScroll, {
              immediate: true,
              force: true,
            });
          } else {
            window.scrollTo(0, targetScroll);
          }
          ScrollTrigger.update();
          st.getTween()?.progress(1);
        }
        updateScrollIndicators();
      },
    });
    toggleTlRef.current = tl;

    if (closing) {
      tl.to(closing, { height: 0, duration, ease }, 0);
      tl.to(
        closing.firstElementChild,
        { autoAlpha: 0, y: -8, duration: duration * 0.5, ease: "power2.in" },
        0,
      );
    }

    if (opening) {
      tl.fromTo(opening, { height: 0 }, { height: openingTo, duration, ease }, 0);
      tl.fromTo(
        opening.firstElementChild,
        { autoAlpha: 0, y: -8 },
        { autoAlpha: 1, y: 0, duration: duration * 0.7, ease: "power2.out" },
        duration * 0.3,
      );
    }

    if (isPinned) {
      tl.to(track, { y: -desiredOffset, duration, ease }, 0);
      if (progressThumbRef.current) {
        tl.to(
          progressThumbRef.current,
          {
            scaleY: finalMax > 0 ? desiredOffset / finalMax : 0,
            duration,
            ease,
          },
          0,
        );
      }
    } else {
      tl.to(
        viewport,
        {
          scrollTop: desiredOffset,
          duration,
          ease,
          onUpdate: updateScrollIndicators,
        },
        0,
      );
    }
  };

  // Smooth scroll using GSAP when arrow controls are tapped on mobile/tablet
  const handleSmoothScroll = (direction: "up" | "down") => {
    const el = listViewportRef.current;
    if (!el) return;

    const scrollAmount = direction === "down" ? 150 : -150;
    const targetScroll = Math.max(
      0,
      Math.min(el.scrollHeight - el.clientHeight, el.scrollTop + scrollAmount),
    );

    gsap.to(el, {
      scrollTop: targetScroll,
      duration: 0.35,
      ease: "power2.out",
      onUpdate: updateScrollIndicators,
    });
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-[#F2EDE5] overflow-hidden lg:h-screen lg:min-h-[820px] flex flex-col justify-center py-8 sm:py-12 lg:py-0"
    >
      {/* Top-Left Section Label (Desktop & Large Screens) */}
      <div className="absolute top-8 sm:top-10 lg:top-14 left-6 sm:left-10 lg:left-16 z-20 pointer-events-none hidden lg:block">
        <p className="font-jost uppercase text-[11px] sm:text-[13px] tracking-[0.2em] text-[#183c35] font-medium">
          {sectionLabel}
        </p>
      </div>

      {/* Main Container */}
      <div className="relative w-full lg:h-full flex flex-col lg:flex-row lg:items-center lg:justify-end">
        {/* Desktop Map Background with Zoom Out */}
        <div className="absolute inset-0 hidden lg:block select-none pointer-events-none overflow-hidden">
          <div
            ref={desktopMapRef}
            className="relative w-full h-full will-change-transform"
          >
            <Image
              src={mapImageDesktop}
              alt="Location Advantage Map"
              fill
              sizes="100vw"
              className="object-cover object-center"
              priority
            />
          </div>
        </div>

        {/* Mobile Section Header & Panoramic Map with Zoom Out */}
        <div className="w-full px-4 sm:px-6 md:px-10 mb-5 lg:hidden">
          <div className="flex items-center justify-between mb-2">
            <p className="font-jost uppercase text-[11px] sm:text-[12px] tracking-[0.2em] text-[#183c35] font-medium">
              {sectionLabel}
            </p>
          </div>
          <div
            ref={mobileMapContainerRef}
            className="relative w-full aspect-[16/9] sm:aspect-[16/10] md:aspect-[16/8] overflow-hidden rounded-sm shadow-sm select-none"
          >
            <div
              ref={mobileMapRef}
              className="relative w-full h-full will-change-transform"
            >
              <Image
                src={mapImageMobile}
                alt="Location Advantage Map"
                fill
                sizes="(max-width: 1023px) 100vw, 50vw"
                className="object-cover object-center"
                priority
              />
            </div>
          </div>
        </div>

        {/* Floating / Stacked Dark Green Card */}
        <div className="relative z-20 w-full px-4 sm:px-6 lg:px-0 lg:w-auto lg:absolute lg:right-0 lg:top-[8vh] lg:h-[84vh] lg:mr-8 xl:mr-16 2xl:mr-24">
          <div className="w-85 mx-auto md:w-full md:max-w-[560px] lg:w-[470px] lg:max-w-none lg:h-full lg:flex lg:flex-col bg-[#183b35] text-white p-5 sm:p-7 md:p-9 lg:px-10 lg:py-8">
            {/* Header: Title & Cursive */}
            <div
              ref={headerRef}
              className="mb-4 sm:mb-6 lg:mb-6 will-change-[clip-path]"
            >
              <div className="flex items-start justify-between">
                <h2 className="font-ramillas uppercase text-white font-normal text-2xl sm:text-3xl lg:text-[30px] leading-[1.08] flex-1">
                  {heading.main}
                  <span className="block text-right pt-2">{heading.sub}</span>
                </h2>

                {/* Mobile/Tablet GSAP 1-Tap Scroll Controls when list has many items */}
                {hasOverflow && (
                  <div className="flex lg:hidden items-center gap-1.5 ml-3 pt-1">
                    <button
                      type="button"
                      onClick={() => handleSmoothScroll("up")}
                      disabled={!canScrollUp}
                      aria-label="Scroll up"
                      className={`w-7 h-7 rounded-full border border-white/20 flex items-center justify-center text-xs transition-colors ${
                        canScrollUp
                          ? "text-secondary hover:bg-white/10 hover:border-secondary cursor-pointer"
                          : "text-white/20 border-white/10 cursor-not-allowed"
                      }`}
                    >
                      <IoChevronUpOutline />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSmoothScroll("down")}
                      disabled={!canScrollDown}
                      aria-label="Scroll down"
                      className={`w-7 h-7 rounded-full border border-white/20 flex items-center justify-center text-xs transition-colors ${
                        canScrollDown
                          ? "text-secondary hover:bg-white/10 hover:border-secondary cursor-pointer"
                          : "text-white/20 border-white/10 cursor-not-allowed"
                      }`}
                    >
                      <IoChevronDownOutline />
                    </button>
                  </div>
                )}
              </div>
              <span className="block font-altesse text-secondary font-normal text-[52px] sm:text-[68px] lg:text-[80px] xl:text-[92px] leading-[0.78] -mt-1 lg:-mt-4 pointer-events-none">
                {heading.cursive}
              </span>
            </div>

            {/* Location Advantages List Viewport */}
            <div className="relative lg:flex-1 lg:min-h-0">
              {/* Top fade gradient when scrolled down on mobile */}
              {hasOverflow && canScrollUp && (
                <div className="lg:hidden absolute top-0 left-0 right-3 h-4 bg-gradient-to-b from-[#183b35] to-transparent z-10 pointer-events-none" />
              )}

              <div
                ref={listViewportRef}
                onScroll={updateScrollIndicators}
                className={`relative ${
                  hasOverflow
                    ? "max-h-[290px] sm:max-h-[340px] md:max-h-[380px] overflow-y-auto pr-2 location-adv-scroll lg:max-h-none lg:h-full lg:overflow-hidden lg:pr-4"
                    : "h-auto"
                }`}
              >
                {/* Track: animated upward via GSAP scrub on desktop */}
                <div
                  ref={listTrackRef}
                  className="flex flex-col will-change-transform"
                >
                  {hasCategories
                    ? categories!.map((group, catIndex) => {
                        const isOpen = openIndex === catIndex;
                        return (
                          <div
                            key={group.category}
                            ref={(el) => {
                              categoryRefs.current[catIndex] = el;
                            }}
                            className="location-adv-item border-b border-white/40 will-change-[transform,opacity]"
                          >
                            <button
                              type="button"
                              onClick={() => toggleCategory(catIndex)}
                              aria-expanded={isOpen}
                              className="w-full py-3 sm:py-3.5 lg:py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                            >
                              <span
                                className={`font-jost uppercase text-[12px] sm:text-[13px] lg:text-[14px] tracking-[0.15em] font-medium transition-colors duration-200 ${
                                  isOpen
                                    ? "text-secondary"
                                    : "text-white group-hover:text-secondary"
                                }`}
                              >
                                {group.category}
                              </span>
                              <IoChevronDownOutline
                                className={`shrink-0 text-sm sm:text-base transition-transform duration-300 ${
                                  isOpen
                                    ? "rotate-180 text-secondary"
                                    : "text-white/70 group-hover:text-secondary"
                                }`}
                              />
                            </button>

                            {/* Height/opacity are driven by GSAP in toggleCategory.
                                Inline styles only set the initial state and never
                                change between renders, so React won't fight GSAP. */}
                            <div
                              ref={(el) => {
                                panelRefs.current[catIndex] = el;
                              }}
                              aria-hidden={!isOpen}
                              className="overflow-hidden"
                              style={{
                                height:
                                  catIndex === INITIAL_OPEN_INDEX ? "auto" : 0,
                              }}
                            >
                              <div
                                className="pb-2 lg:pb-3"
                                style={
                                  catIndex === INITIAL_OPEN_INDEX
                                    ? undefined
                                    : { opacity: 0, visibility: "hidden" }
                                }
                              >
                                  {group.items.map((item, itemIndex) => (
                                    <div
                                      key={itemIndex}
                                      className="border-t border-white/15 py-2.5 sm:py-3 lg:py-3.5 flex items-center justify-between gap-4"
                                    >
                                      <span className="font-jost text-white font-light text-[13px] sm:text-[15px] lg:text-[16px] tracking-wide">
                                        {item.title}
                                      </span>
                                      <div className="flex items-baseline gap-1.5 shrink-0">
                                        <span className="font-ramillas text-lg sm:text-xl lg:text-[22px] font-normal text-secondary">
                                          {item.distance}
                                        </span>
                                        <span className="font-jost text-[10px] sm:text-[11px] lg:text-[12px] uppercase tracking-wider text-white/70 font-light">
                                          {item.distanceType}
                                        </span>
                                      </div>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    : list.map((item, index) => (
                        <div
                          key={index}
                          className="location-adv-item border-b border-white/40 py-3 sm:py-3.5 lg:py-5 flex items-center justify-between gap-4 will-change-[transform,opacity]"
                        >
                          <span className="font-jost text-white font-light text-[13px] sm:text-[15px] lg:text-[16px] tracking-wide">
                            {item.title}
                          </span>
                          <div className="flex items-baseline gap-1.5 shrink-0">
                            <span className="font-ramillas text-lg sm:text-xl lg:text-[22px] font-normal text-secondary">
                              {item.distance}
                            </span>
                            <span className="font-jost text-[10px] sm:text-[11px] lg:text-[12px] uppercase tracking-wider text-white/70 font-light">
                              {item.distanceType}
                            </span>
                          </div>
                        </div>
                      ))}
                </div>
              </div>

              {/* Bottom fade gradient when more content below on mobile */}
              {hasOverflow && canScrollDown && (
                <div className="lg:hidden absolute bottom-0 left-0 right-3 h-4 bg-gradient-to-t from-[#183b35] to-transparent z-10 pointer-events-none" />
              )}

              {/* Progress Indicator Track & Thumb (desktop only when overflowing) */}
              {hasOverflow && (
                <div className="hidden lg:block absolute right-0 top-0 bottom-0 w-[2px] bg-white/10 rounded-full overflow-hidden pointer-events-none">
                  <div
                    ref={progressThumbRef}
                    className="w-full h-full bg-secondary origin-top rounded-full scale-y-0 will-change-transform"
                  />
                </div>
              )}
            </div>

            {/* Bottom: Open in Google Maps */}
            <div className="mt-6 sm:mt-7 lg:mt-7 flex justify-center">
              <a
                href={mapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2.5 font-jost text-[11px] sm:text-sm uppercase text-white hover:text-secondary transition-colors duration-200 pb-1 border-b border-[#C4A878] hover:border-secondary"
              >
                <span>{mapLinkText}</span>
                <span className="text-sm transition-transform duration-200 group-hover:translate-x-1">
                  <GrLinkNext />
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Scrollbar Styles for mobile overflow scroll */}
      <style jsx>{`
        .location-adv-scroll {
          scrollbar-width: thin;
          scrollbar-color: #c4a878 rgba(255, 255, 255, 0.12);
          -webkit-overflow-scrolling: touch;
          touch-action: pan-y;
          overscroll-behavior-y: auto;
        }
        .location-adv-scroll::-webkit-scrollbar {
          width: 4px !important;
          display: block !important;
        }
        .location-adv-scroll::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.08);
          border-radius: 9999px;
        }
        .location-adv-scroll::-webkit-scrollbar-thumb {
          background: #c4a878;
          border-radius: 9999px;
        }
        .location-adv-scroll::-webkit-scrollbar-thumb:hover {
          background: #d8be8d;
        }
      `}</style>
    </section>
  );
}
