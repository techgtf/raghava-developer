"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ZoomIn } from "lucide-react";
import { gsap, ScrollTrigger, registerGSAP } from "@/website/utils/gsap";
import useZoomOut from "@/website/hooks/useZoomOut";
import { openPopup } from "@/website/components/Popup";
import Lightbox, { Slide } from "yet-another-react-lightbox";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Download from "yet-another-react-lightbox/plugins/download";
import Captions from "yet-another-react-lightbox/plugins/captions";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import "yet-another-react-lightbox/plugins/counter.css";
import "yet-another-react-lightbox/plugins/captions.css";

export interface FloorPlanImage {
  src: string;
  alt: string;
  label?: string;
  title?: string;
}

export interface FloorPlanItem {
  id: string;
  title: string;
  units: string;
  area: string;
  images: FloorPlanImage[];
}

export interface FloorPlanProps {
  sectionLabel: string;
  downloadLabel: string;
  downloadHref: string;
  masterPlanImage: string;
  masterPlanAlt: string;
  masterPlanLabel: string;
  headingLine1: string;
  headingLine2: string;
  cursiveText: string;
  mascotImage: string;
  mascotAlt: string;
  viewPlanLabel: string;
  plans: FloorPlanItem[];
}

interface DisplayMedia {
  src: string;
  alt: string;
  isMaster: boolean;
}

export default function FloorPlan({
  sectionLabel,
  downloadLabel,
  downloadHref,
  masterPlanImage,
  masterPlanAlt,
  masterPlanLabel,
  headingLine1,
  headingLine2,
  cursiveText,
  mascotImage,
  mascotAlt,
  viewPlanLabel,
  plans,
}: FloorPlanProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const entranceGroupRef = useRef<HTMLDivElement>(null);
  const bottomTitleRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const leopardAreaRef = useRef<HTMLDivElement>(null);
  const leftControlsEntranceRef = useRef<HTMLDivElement>(null);
  const listViewportRef = useRef<HTMLDivElement>(null);
  const listTrackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const transitionLayerRef = useRef<HTMLDivElement>(null);
  const clipTweenRef = useRef<gsap.core.Tween | null>(null);

  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const [displayedMedia, setDisplayedMedia] = useState<DisplayMedia>({
    src: masterPlanImage,
    alt: masterPlanAlt,
    isMaster: true,
  });
  const [incomingMedia, setIncomingMedia] = useState<DisplayMedia | null>(null);

  const activePlan = plans.find((p) => p.id === activePlanId) ?? null;

  // Lightbox slides: Master Plan first, followed by all floor plan images
  const slides: Slide[] = useMemo(() => {
    const list: Slide[] = [
      {
        src: masterPlanImage,
        alt: masterPlanAlt,
        title: masterPlanLabel,
        description: "Master Plan",
        download: masterPlanImage,
      },
    ];

    plans.forEach((plan) => {
      plan.images.forEach((img) => {
        list.push({
          src: img.src,
          alt: img.alt || plan.title,
          title:
            img.title ||
            (plan.images.length > 1 && img.label
              ? `${plan.title} — ${img.label}`
              : plan.title),
          description: `${plan.units} | ${plan.area}${img.label ? ` - ${img.label}` : ""}`,
          download: img.src,
        });
      });
    });

    return list;
  }, [masterPlanImage, masterPlanAlt, masterPlanLabel, plans]);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const handleOpenLightbox = useCallback(
    (e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      const currentSrc = displayedMedia.src;
      const foundIndex = slides.findIndex(
        (s) => (s as { src?: string }).src === currentSrc,
      );
      setLightboxIndex(foundIndex >= 0 ? foundIndex : 0);
      setLightboxOpen(true);
    },
    [displayedMedia.src, slides],
  );

  const { imageRef: mainImageRef } = useZoomOut<HTMLElement, HTMLDivElement>({
    triggerRef: sectionRef,
    initialScale: 1.6,
    finalScale: 1,
    start: "top bottom",
    end: "top top",
    scrub: true,
  });

  const triggerClipTransition = useCallback((nextMedia: DisplayMedia) => {
    if (clipTweenRef.current) {
      clipTweenRef.current.kill();
      clipTweenRef.current = null;
    }
    setIncomingMedia(nextMedia);
  }, []);

  useEffect(() => {
    if (!incomingMedia || !transitionLayerRef.current) return;

    registerGSAP();
    const el = transitionLayerRef.current;

    clipTweenRef.current = gsap.fromTo(
      el,
      { clipPath: "inset(0% 100% 0% 0%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.75,
        ease: "power3.inOut",
        onComplete: () => {
          setDisplayedMedia(incomingMedia);
          setIncomingMedia(null);
          clipTweenRef.current = null;
        },
      },
    );

    return () => {
      if (clipTweenRef.current) {
        clipTweenRef.current.kill();
        clipTweenRef.current = null;
      }
    };
  }, [incomingMedia]);

  const scrollSectionIntoViewOnMobile = useCallback(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      sectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, []);

  const handleSelectPlan = (plan: FloorPlanItem) => {
    if (!plan.images.length) return;
    setActivePlanId(plan.id);
    setActiveImageIndex(0);
    const first = plan.images[0];
    triggerClipTransition({
      src: first.src,
      alt: first.alt,
      isMaster: false,
    });
    scrollSectionIntoViewOnMobile();
  };

  const handleBackToMaster = () => {
    setActivePlanId(null);
    setActiveImageIndex(0);
    triggerClipTransition({
      src: masterPlanImage,
      alt: masterPlanAlt,
      isMaster: true,
    });
    scrollSectionIntoViewOnMobile();
  };

  const handleStepImage = (direction: "prev" | "next") => {
    if (!activePlan || activePlan.images.length <= 1) return;
    const total = activePlan.images.length;
    const nextIndex =
      direction === "next"
        ? (activeImageIndex + 1) % total
        : (activeImageIndex - 1 + total) % total;
    setActiveImageIndex(nextIndex);
    const target = activePlan.images[nextIndex];
    triggerClipTransition({
      src: target.src,
      alt: target.alt,
      isMaster: false,
    });
  };

  useEffect(() => {
    registerGSAP();

    let mm: gsap.MatchMedia | undefined;
    let cancelled = false;

    document.fonts.ready.then(() => {
      if (cancelled || !sectionRef.current) return;

      mm = gsap.matchMedia();

      const runEntranceAnimations = () => {
        const triggerConfig = {
          trigger: sectionRef.current,
          start: "top 30%",
          toggleActions: "play none none reverse",
        };

        if (bottomTitleRef.current) {
          gsap.fromTo(
            bottomTitleRef.current,
            { clipPath: "inset(0% 100% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.8,
              ease: "power3.out",
              scrollTrigger: triggerConfig,
            },
          );
        }

        if (headingRef.current) {
          gsap.fromTo(
            headingRef.current,
            { clipPath: "inset(-25% 100% -25% -15%)" },
            {
              clipPath: "inset(-25% -15% -25% -15%)",
              duration: 1.8,
              ease: "power3.out",
              clearProps: "clipPath",
              scrollTrigger: triggerConfig,
            },
          );
        }

        if (listViewportRef.current) {
          gsap.fromTo(
            listViewportRef.current,
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 2.1,
              ease: "power2.out",
              scrollTrigger: triggerConfig,
            },
          );
        }

        if (leopardAreaRef.current) {
          gsap.fromTo(
            leopardAreaRef.current,
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 2.1,
              delay: 0.3,
              ease: "power2.out",
              scrollTrigger: triggerConfig,
            },
          );
        }

        if (leftControlsEntranceRef.current) {
          gsap.fromTo(
            leftControlsEntranceRef.current,
            { opacity: 0 },
            {
              opacity: 1,
              duration: 1.5,
              ease: "power2.out",
              scrollTrigger: triggerConfig,
            },
          );
        }
      };

      // Desktop (>= 1024px): 2-plan scrollable viewport with ScrollTrigger pin
      mm.add("(min-width: 1024px)", () => {
        runEntranceAnimations();

        const viewportEl = listViewportRef.current;
        const trackEl = listTrackRef.current;
        if (!viewportEl || !trackEl || plans.length === 0) return;

        const measureTwoPlansHeight = () => {
          const first = itemRefs.current[0];
          const second = itemRefs.current[1];
          if (first && second) {
            return first.offsetHeight + second.offsetHeight;
          }
          if (first) {
            return first.offsetHeight;
          }
          return 0;
        };

        const applyViewportHeight = () => {
          const twoHeight = measureTwoPlansHeight();
          if (twoHeight > 0) {
            viewportEl.style.height = `${twoHeight}px`;
          }
          return twoHeight;
        };

        applyViewportHeight();

        if (plans.length > 2) {
          const getScrollDistance = () => {
            const twoHeight = applyViewportHeight();
            return Math.max(0, trackEl.scrollHeight - twoHeight);
          };

          gsap.to(trackEl, {
            y: () => -getScrollDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              pin: true,
              scrub: 0.6,
              start: "top top",
              end: () => `+=${Math.max(getScrollDistance() * 2.2, 480)}`,
              invalidateOnRefresh: true,
              onRefresh: () => {
                applyViewportHeight();
              },
            },
          });

          ScrollTrigger.refresh();
        }

        return () => {
          viewportEl.style.height = "";
        };
      });

      // Mobile & Tablet (< 1024px): natural stacked scroll without pinning
      mm.add("(max-width: 1023px)", () => {
        if (listViewportRef.current) {
          listViewportRef.current.style.height = "";
        }

        runEntranceAnimations();
      });
    });

    return () => {
      cancelled = true;
      mm?.revert();
    };
  }, [plans]);

  const currentImage = activePlan?.images[activeImageIndex];
  const currentTitle = activePlan
    ? currentImage?.title ||
      (activePlan.images.length > 1 && currentImage?.label
        ? `${activePlan.title} — ${currentImage.label}`
        : activePlan.title)
    : masterPlanLabel;
  const totalImages = activePlan ? activePlan.images.length : 0;
  const showArrows = Boolean(activePlan && totalImages > 1);
  const currentSubLabel =
    activePlan && activePlan.images[activeImageIndex]?.label
      ? activePlan.images[activeImageIndex].label
      : null;

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-dvh lg:h-dvh flex flex-col lg:flex-row overflow-hidden bg-primary shadow-[0_-2px_0_0_#183C35,0_2px_0_0_#183C35]"
    >
      {/* Left Panel: Master Plan / Selected Floor Plan */}
      <div className="relative w-full lg:w-[55.5%] h-[52vh] min-h-[360px] sm:h-[60vh] lg:min-h-0 lg:h-full overflow-hidden bg-[#0e2420]">
        {/* Base Image Layer */}
        <div
          ref={mainImageRef}
          onClick={handleOpenLightbox}
          className={`absolute inset-0 cursor-zoom-in ${
            displayedMedia.isMaster ? "" : "bg-[#f5f0e7]"
          }`}
          title="Click to view full image"
        >
          <Image
            src={displayedMedia.src}
            alt={displayedMedia.alt}
            fill
            sizes="(max-width: 1024px) 100vw, 56vw"
            className={
              displayedMedia.isMaster
                ? "object-cover object-center"
                : "object-contain object-center px-4 py-16 sm:p-10 md:px-12 md:py-20 lg:p-14"
            }
            priority
          />
        </div>

        {/* Incoming Clip-Path Animated Layer */}
        {incomingMedia && (
          <div
            ref={transitionLayerRef}
            onClick={handleOpenLightbox}
            className={`absolute inset-0 z-10 cursor-zoom-in ${
              incomingMedia.isMaster ? "bg-[#0e2420]" : "bg-[#f5f0e7]"
            }`}
            style={{ clipPath: "inset(0% 100% 0% 0%)" }}
            title="Click to view full image"
          >
            <Image
              src={incomingMedia.src}
              alt={incomingMedia.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 56vw"
              className={
                incomingMedia.isMaster
                  ? "object-cover object-center"
                  : "object-contain object-center px-4 py-16 sm:p-10 md:px-12 md:py-20 lg:p-14"
              }
            />
          </div>
        )}

        {/* Top & Bottom Scrims for Legibility */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 sm:h-36 bg-gradient-to-b from-black/80 via-black/45 to-transparent z-20" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 sm:h-44 bg-gradient-to-t from-black/85 via-black/55 to-transparent z-20" />

        {/* Overlay Controls (Top Row: Floor Plans + Full View & Download Pills, Bottom: Title + Multi-Plan Arrows) */}
        <div className="absolute inset-0 z-30 pointer-events-none flex flex-col justify-between p-4 sm:p-8 lg:p-10">
          {/* Top Row: Vertically Centered Section Label & Action Buttons */}
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            <span className="font-ramillas text-xs sm:text-base uppercase text-white whitespace-nowrap">
              {sectionLabel}
            </span>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={handleOpenLightbox}
                className="cursor-pointer lg:hidden inline-flex items-center gap-1.5 rounded-[33px] border border-white/80 bg-black/35 backdrop-blur-[4px] px-3 py-1.5 sm:px-4 sm:py-2.5 font-jost text-[11px] sm:text-xs uppercase text-white whitespace-nowrap transition-colors duration-300 hover:bg-white hover:text-primary"
                title="View image in full screen"
              >
                <ZoomIn className="w-3.5 h-3.5" />
                <span>Full View</span>
              </button>

              {plans.length > 0 && (
                <div
                  ref={leftControlsEntranceRef}
                  className="pointer-events-auto"
                >
                  <a
                    href={downloadHref}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-[33px] border border-white bg-transparent backdrop-blur-[2px] px-3.5 py-2 sm:px-5 sm:py-3 font-jost text-[11px] sm:text-sm uppercase text-white whitespace-nowrap transition-colors duration-300 hover:bg-white hover:text-primary"
                  >
                    {downloadLabel}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Bottom-Left Title + Bottom-Right Arrows */}
          <div className="flex items-end justify-between gap-3 sm:gap-4">
            <div ref={bottomTitleRef} className="min-w-0">
              {/* {currentSubLabel && (
                <p className="font-jost text-[10px] sm:text-xs uppercase text-secondary mb-0.5 sm:mb-1">
                  {currentSubLabel}
                </p>
              )} */}
              <h3 className="font-ramillas text-xl sm:text-3xl lg:text-[36px] leading-tight uppercase text-white line-clamp-2 sm:truncate">
                {currentTitle}
              </h3>
            </div>

            {showArrows && (
              <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                <span className="font-jost text-[11px] sm:text-xs text-white/85 mr-0.5 sm:mr-1">
                  {activeImageIndex + 1} / {totalImages}
                </span>
                <button
                  type="button"
                  onClick={() => handleStepImage("prev")}
                  aria-label="Previous floor plan"
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border border-white/60 bg-black/25 backdrop-blur-sm text-white flex items-center justify-center transition-colors duration-300 hover:bg-white hover:text-primary"
                >
                  <ArrowLeft
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                    strokeWidth={1.5}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepImage("next")}
                  aria-label="Next floor plan"
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border border-white/60 bg-black/25 backdrop-blur-sm text-white flex items-center justify-center transition-colors duration-300 hover:bg-white hover:text-primary"
                >
                  <ArrowRight
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                    strokeWidth={1.5}
                  />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Panel: Heading, 2-Plan Scrollable Window, Master Plan Button & Leopard */}
      <div className="relative w-full lg:w-[44.5%] lg:h-full bg-primary text-white flex flex-col justify-between px-5 sm:px-10 lg:px-12 xl:px-16 pt-8 sm:pt-10 lg:pt-16 pb-0 overflow-hidden">
        <div
          ref={entranceGroupRef}
          className="flex flex-col justify-between gap-6 lg:gap-0 lg:h-full"
        >
          {/* Heading */}
          <div ref={headingRef} className="shrink-0">
            <h2 className="font-ramillas text-[28px] sm:text-4xl md:text-[38px] lg:text-[40px] xl:text-[44px] leading-[1.05] uppercase text-white">
              {headingLine1}
            </h2>
            <p className="font-ramillas text-[28px] sm:text-4xl md:text-[38px] lg:text-[40px] xl:text-[44px] leading-[1.05] uppercase text-white ml-[22%] sm:ml-[29%] md:ml-[34%] lg:ml-[29%] mt-1">
              {headingLine2}
            </p>
            <p className="font-altesse text-secondary text-5xl sm:text-7xl lg:text-[74px] xl:text-[136px] leading-[0.85] -mt-3 sm:-mt-10 md:-mt-6 lg:-mt-10 sm:-ml-3 md:ml-0 lg:-ml-3 select-none">
              {cursiveText}
            </p>
          </div>

          {/* 2-Plan Viewport Window (full list on mobile, 2-plan window on desktop) */}
          <div
            ref={listViewportRef}
            className="relative overflow-visible lg:overflow-hidden lg:my-auto shrink-0"
          >
            <div ref={listTrackRef} className="will-change-transform">
              {plans.length > 0 ? (
                <>
                  {plans.map((plan, index) => {
                    const isSelected = activePlanId === plan.id;
                    return (
                      <div
                        key={`${plan.id} ${index}`}
                        ref={(el) => {
                          itemRefs.current[index] = el;
                        }}
                        className={`py-4 sm:py-6 flex items-center justify-between gap-3 sm:gap-4 ${
                          index > 0 ? "border-t border-white/25" : ""
                        }`}
                      >
                        <div className="min-w-0">
                          <h4
                            className={`font-ramillas text-base sm:text-xl transition-colors duration-300 ${
                              isSelected ? "text-secondary" : "text-white"
                            }`}
                          >
                            {plan.title}
                          </h4>
                          <p className="font-jost text-xs sm:text-sm text-white mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                            <span>{plan.units}</span>
                            <span className="text-white">|</span>
                            <span className="text-secondary">{plan.area}</span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSelectPlan(plan)}
                          className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 sm:gap-2 pb-1.5 border-b font-jost text-xs sm:text-xs leading-normal lg:leading-6.5 uppercase transition-colors duration-300 ${
                            isSelected
                              ? "border-secondary text-secondary"
                              : "text-white border-secondary"
                          }`}
                        >
                          <span>{viewPlanLabel}</span>
                          <ArrowRight
                            className="w-3.5 h-3.5"
                            strokeWidth={1.5}
                          />
                        </button>
                      </div>
                    );
                  })}
                </>
              ) : (
                <div className="lg:pl-10">
                  <div className="pointer-events-auto">
                    <button
                      type="button"
                      onClick={openPopup}
                      className="cursor-pointer inline-flex items-center justify-center rounded-[33px] border border-white bg-transparent backdrop-blur-[2px] px-3.5 py-2 sm:px-5 sm:py-3 font-jost text-[11px] sm:text-sm uppercase text-white whitespace-nowrap transition-colors duration-300 hover:bg-white hover:text-primary"
                    >
                      View Floor Plans
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Area: Master Plan Return Button (above leopard, right-aligned on desktop) + Leopard Mascot */}
          <div
            ref={leopardAreaRef}
            className="flex flex-col items-center shrink-0 pb-0"
          >
            <div className="w-full min-h-0 lg:min-h-[40px] flex items-center justify-center lg:justify-end mb-2 lg:mb-1">
              {activePlan && (
                <button
                  type="button"
                  onClick={handleBackToMaster}
                  className="inline-flex items-center gap-2 rounded-full border border-secondary/75 bg-primary/90 px-5 py-2 font-jost text-[11px] sm:text-xs uppercase text-secondary transition-all duration-300 hover:bg-secondary hover:text-primary animate-fadeIn"
                >
                  <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{masterPlanLabel}</span>
                </button>
              )}
            </div>

            <div className="relative w-36 sm:w-48 lg:w-52 xl:w-60 select-none pointer-events-none leading-none">
              <Image
                src={mascotImage}
                alt={mascotAlt}
                width={240}
                height={240}
                sizes="(max-width: 1024px) 192px, 240px"
                className="block w-full h-auto object-contain object-bottom"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox for Master Plan & Floor Plans in Full View */}
      <Lightbox
        open={lightboxOpen}
        close={() => setLightboxOpen(false)}
        index={lightboxIndex}
        slides={slides}
        className="font-jost"
        plugins={[Fullscreen, Thumbnails, Zoom, Counter, Download, Captions]}
        zoom={{
          maxZoomPixelRatio: 4,
          zoomInMultiplier: 2,
          scrollToZoom: true,
        }}
        captions={{ showToggle: true }}
        counter={{ container: { style: { top: "unset", bottom: 0 } } }}
      />
    </section>
  );
}
