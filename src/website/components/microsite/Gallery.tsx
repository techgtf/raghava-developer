"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Lightbox, { Slide } from "yet-another-react-lightbox";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Download from "yet-another-react-lightbox/plugins/download";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Video from "yet-another-react-lightbox/plugins/video";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import "yet-another-react-lightbox/plugins/counter.css";
import "yet-another-react-lightbox/plugins/captions.css";
import { gsap, ScrollTrigger, registerGSAP } from "@/website/utils/gsap";
import Watermark from "../common/Watermark";

export interface GalleryWalkthrough {
  type: "image" | "video";
  src: string;
  label: string;
  thumbnail?: string;
  poster?: string;
  alt?: string;
}

export interface GalleryImageItem {
  src: string;
  alt: string;
  watermark?: string;
  title?: string;
}

export interface GalleryProps {
  headingLine1: string;
  headingLine2: string;
  cursiveText: string;
  horseImage: string;
  walkthrough: GalleryWalkthrough;
  viewAllLabel: string;
  images: GalleryImageItem[];
}

function LightboxSlideOverlay({
  slide,
  children,
}: {
  slide: Slide;
  children: React.ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [offsets, setOffsets] = useState<{ right: number; bottom: number } | null>(null);
  const watermark = (slide as { watermark?: string }).watermark;

  useEffect(() => {
    if (!watermark) return;

    const updateOffsets = () => {
      const container = containerRef.current;
      if (!container) return;
      const img = container.querySelector<HTMLImageElement>("img.yarl__slide_image");
      if (!img) return;

      const containerRect = container.getBoundingClientRect();
      const imgRect = img.getBoundingClientRect();

      if (imgRect.width === 0 || imgRect.height === 0) return;

      const right = Math.max(0, containerRect.right - imgRect.right);
      const bottom = Math.max(0, containerRect.bottom - imgRect.bottom);

      setOffsets({ right, bottom });
    };

    updateOffsets();

    const container = containerRef.current;
    const img = container?.querySelector<HTMLImageElement>("img.yarl__slide_image");
    if (img && !img.complete) {
      img.addEventListener("load", updateOffsets);
    }

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateOffsets)
        : null;
    if (ro && container) ro.observe(container);
    if (ro && img) ro.observe(img);

    window.addEventListener("resize", updateOffsets);

    return () => {
      img?.removeEventListener("load", updateOffsets);
      ro?.disconnect();
      window.removeEventListener("resize", updateOffsets);
    };
  }, [watermark]);

  return (
    <div ref={containerRef} className="relative w-full h-full flex items-center justify-center">
      {children}
      {watermark && offsets ? (
        <Watermark
          label={watermark}
          style={{
            right: `${offsets.right + 14}px`,
            bottom: `${offsets.bottom + 14}px`,
          }}
          className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
        />
      ) : null}
    </div>
  );
}

export default function Gallery({
  headingLine1,
  headingLine2,
  cursiveText,
  horseImage,
  walkthrough,
  viewAllLabel,
  images,
}: GalleryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const walkthroughMediaRef = useRef<HTMLDivElement>(null);
  const walkthroughLabelRef = useRef<HTMLDivElement>(null);
  const horseRef = useRef<HTMLDivElement>(null);
  const sliderEntranceRef = useRef<HTMLDivElement>(null);
  const sliderViewportRef = useRef<HTMLDivElement>(null);
  const sliderTrackRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const viewFullBtnRef = useRef<HTMLButtonElement>(null);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);

  useEffect(() => {
    registerGSAP();

    let ctx: gsap.Context | undefined;
    let cancelled = false;

    document.fonts.ready.then(() => {
      if (cancelled || !sectionRef.current) return;

      ctx = gsap.context(() => {
        // 1. Entrance timeline when section comes into view
        const entranceTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top center",
            toggleActions: "play none none reverse",
          },
        });

        // Heading: clip-path left to right (negative insets preserve cursive swashes)
        if (headingRef.current) {
          entranceTl.fromTo(
            headingRef.current,
            { clipPath: "inset(-25% 100% -35% -15%)" },
            {
              clipPath: "inset(-25% -15% -35% -15%)",
              duration: 1.3,
              ease: "power2.inOut",
              clearProps: "clipPath",
            },
          );
        }

        // Walkthrough media: clip-path bottom to top (like Hero.tsx)
        if (walkthroughMediaRef.current) {
          entranceTl.fromTo(
            walkthroughMediaRef.current,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.3,
              ease: "power2.inOut",
              clearProps: "clipPath",
            },
            "<",
          );
        }

        if (walkthroughLabelRef.current) {
          entranceTl.fromTo(
            walkthroughLabelRef.current,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.9, ease: "power2.out" },
            "<+0.2",
          );
        }

        // Right side slider: comes from bottom of viewport to its position
        if (sliderEntranceRef.current) {
          entranceTl.fromTo(
            sliderEntranceRef.current,
            { y: () => window.innerHeight },
            {
              y: 0,
              duration: 1.3,
              ease: "power3.out",
              clearProps: "transform",
            },
            "<+0.1",
          );
        }

        // Horse: fade in
        if (horseRef.current) {
          entranceTl.fromTo(
            horseRef.current,
            { opacity: 0 },
            {
              opacity: 1,
              duration: 1.0,
              ease: "power2.out",
            },
            "<+0.35",
          );
        }

        // Overlay and View Full Gallery: fade in
        const fadeTargets = [overlayRef.current, viewFullBtnRef.current].filter(
          Boolean,
        );
        if (fadeTargets.length > 0) {
          entranceTl.fromTo(
            fadeTargets,
            { opacity: 0 },
            {
              opacity: 1,
              duration: 0.9,
              ease: "power2.out",
            },
            "<+0.2",
          );
        }

        // 2. Pinned scroll: right slider moves upward until all gallery images finish
        if (sliderTrackRef.current && sliderViewportRef.current) {
          const getScrollDistance = () => {
            const trackHeight = sliderTrackRef.current?.scrollHeight ?? 0;
            const viewportHeight = sliderViewportRef.current?.clientHeight ?? 0;
            return Math.max(0, trackHeight - viewportHeight);
          };

          gsap.to(sliderTrackRef.current, {
            y: () => -getScrollDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: () =>
                `+=${Math.max(getScrollDistance(), window.innerHeight * 0.75)}`,
              pin: true,
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          });
        }
      }, sectionRef);

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [images.length]);

  const gallerySlides: (Slide & { watermark?: string })[] = images.map(
    (img) => ({
      src: img.src,
      alt: img.alt,
      title: img.title ?? img.alt,
      download: img.src,
      watermark: img.watermark || "Artistic Impression",
    }),
  );

  const walkthroughThumbnail = walkthrough.thumbnail ?? walkthrough.poster;

  const walkthroughSlides: Slide[] =
    walkthrough.type === "video"
      ? [
          {
            type: "video",
            poster: walkthroughThumbnail,
            title: walkthrough.label,
            sources: [{ src: walkthrough.src, type: "video/mp4" }],
          },
        ]
      : [
          {
            src: walkthrough.src,
            alt: walkthrough.alt ?? walkthrough.label,
            title: walkthrough.label,
            download: walkthrough.src,
          },
        ];

  const openGalleryAt = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-dvh bg-[#183C35] text-white overflow-hidden shadow-[0_2px_0_0_#183C35] py-6 sm:py-10 md:py-14 lg:py-16 xl:py-20"
    >
      <div className="app-container h-full w-full">
        <div className="relative grid grid-cols-1 grid-rows-[auto_minmax(0,1fr)] lg:grid-rows-1 lg:grid-cols-[1.22fr_auto_1fr] gap-5 sm:gap-7 lg:gap-12 h-full items-stretch">
          {/* Left Column: Heading, Horse & Walkthrough */}
          <div className="relative flex flex-col justify-center lg:h-full min-h-0">
            <div className="relative w-full max-w-[min(100%,54dvh)] lg:max-w-full mx-auto lg:mx-0 flex flex-col justify-center">
              {/* Heading + Horse Proportional Lockup (1em scales across every viewport) */}
              <div className="relative pt-8 lg:pt-0 mb-[0.55em] pl-[3.05em] text-[clamp(15px,min(4.2vw,2.7dvh),30px)] lg:text-[clamp(24px,min(2.55vw,4.3dvh),44px)]">
                {/* Horse Illustration anchored in em to touch cursive Iris */}
                <div
                  ref={horseRef}
                  style={{ opacity: 0 }}
                  className="pointer-events-none select-none absolute left-0 -bottom-[0.55em] z-20 w-[4.5em] aspect-[211/286]"
                >
                  <Image
                    src={horseImage}
                    alt="IRIS emblem"
                    fill
                    sizes="(max-width: 1024px) 120px, 180px"
                    className="object-contain object-bottom"
                    priority
                  />
                </div>

                {/* Heading */}
                <div
                  ref={headingRef}
                  style={{ clipPath: "inset(-30% 100% -35% -25%)" }}
                  className="relative z-10 pb-[0.3em]"
                >
                  <h2 className="font-ramillas uppercase text-white leading-[1.05] text-[18px] md:text-[28px] lg:text-[44px]">
                    <span className="block whitespace-nowrap pl-[0.5em]">
                      {headingLine1}
                    </span>
                    <span className="block pl-[3.3em] mt-[0.12em] whitespace-nowrap">
                      {headingLine2}
                    </span>
                  </h2>
                  <span className="block font-altesse text-secondary font-normal leading-[0.8] text-[50px] md:text-[82px] lg:text-[136px] -mt-[0.24em] -ml-[0.1em] select-none pointer-events-none">
                    {cursiveText}
                  </span>
                </div>
              </div>

              {/* Walkthrough Media */}
              <div className="relative w-full">
                <div
                  ref={walkthroughMediaRef}
                  style={{ clipPath: "inset(100% 0% 0% 0%)" }}
                  role={walkthrough.type === "video" ? "button" : undefined}
                  tabIndex={walkthrough.type === "video" ? 0 : undefined}
                  aria-label={
                    walkthrough.type === "video"
                      ? `Play ${walkthrough.label}`
                      : undefined
                  }
                  onClick={() => {
                    if (walkthrough.type === "video") {
                      setWalkthroughOpen(true);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (
                      walkthrough.type === "video" &&
                      (e.key === "Enter" || e.key === " ")
                    ) {
                      e.preventDefault();
                      setWalkthroughOpen(true);
                    }
                  }}
                  className={`group relative w-full aspect-[16/10] overflow-hidden bg-[#122e29] focus:outline-none ${
                    walkthrough.type === "video" ? "cursor-pointer" : ""
                  }`}
                >
                  {walkthrough.type === "video" ? (
                    <>
                      {walkthroughThumbnail ? (
                        <Image
                          src={walkthroughThumbnail}
                          alt={walkthrough.alt ?? walkthrough.label}
                          fill
                          sizes="(max-width: 1024px) 100vw, 55vw"
                          className="object-cover"
                          priority
                        />
                      ) : (
                        <video
                          src={walkthrough.src}
                          muted
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover block"
                        />
                      )}
                      {/* Centered Play button for video walkthrough */}
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors duration-300">
                        <span className="w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 rounded-full border border-white/80 bg-[#183C35]/50 backdrop-blur-xs flex items-center justify-center font-jost text-[11px] sm:text-xs tracking-[0.18em] uppercase text-white transition-transform duration-300 group-hover:scale-105">
                          PLAY
                        </span>
                      </div>
                    </>
                  ) : (
                    <Image
                      src={walkthrough.src}
                      alt={walkthrough.alt ?? walkthrough.label}
                      fill
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="object-cover"
                      priority
                    />
                  )}
                </div>

                {/* Walkthrough Label Row */}
                <div
                  ref={walkthroughLabelRef}
                  style={{ opacity: 0 }}
                  className="relative mt-2.5 sm:mt-4 flex items-center justify-center"
                >
                  <span className="font-jost text-[10px] sm:text-[11px] md:text-sm uppercase text-white leading-normal lg:leading-6.5">
                    {walkthrough.label}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Center Vertical Divider */}
          <div
            aria-hidden="true"
            className="hidden lg:block w-px bg-white/25 self-stretch"
          />

          {/* Right Column: Vertical Scrolling Gallery + Gradient Overlay + View Full Gallery */}
          <div className="relative h-full min-h-0 overflow-hidden">
            <div ref={sliderEntranceRef} className="relative h-full w-full">
              <div
                ref={sliderViewportRef}
                className="relative h-full w-full overflow-hidden"
              >
                <div
                  ref={sliderTrackRef}
                  className="flex flex-col gap-4 md:gap-5 pb-24 will-change-transform"
                >
                  {images.map((item, idx) => (
                    <button
                      key={`${item.src}-${idx}`}
                      type="button"
                      onClick={() => openGalleryAt(idx)}
                      aria-label={`View ${item.alt} in full gallery`}
                      className="group relative w-full aspect-[16/10] overflow-hidden bg-[#122e29] text-left cursor-pointer shrink-0"
                    >
                      <Image
                        src={item.src}
                        alt={item.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 40vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <Watermark label={item.watermark || ""} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Gradient Overlay */}
            <div
              ref={overlayRef}
              style={{
                opacity: 0,
                background:
                  "linear-gradient(0deg, #183C35 10%, rgba(24, 60, 53, 0) 100%)",
              }}
              className="pointer-events-none absolute -inset-x-px -bottom-px h-44 md:h-52 z-10 flex items-end justify-center pb-6 md:pb-8"
            >
              <button
                ref={viewFullBtnRef}
                type="button"
                style={{ opacity: 0 }}
                onClick={() => openGalleryAt(0)}
                className="pointer-events-auto inline-flex items-center gap-3 font-jost text-xs md:text-sm leading-normal lg:leading-6.5 uppercase text-white border-b border-secondary pb-2 hover:text-secondary transition-colors cursor-pointer"
              >
                <span>{viewAllLabel}</span>
                <svg
                  className="w-5 h-5 stroke-current"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 12h16m0 0-5.5-5.5M20 12l-5.5 5.5"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full Gallery Lightbox (Zoom in/out, no Share or Slideshow Play) */}
      <Lightbox
        open={lightboxOpen}
        close={() => setLightboxOpen(false)}
        index={lightboxIndex}
        slides={gallerySlides}
        className="font-jost"
        plugins={[Fullscreen, Thumbnails, Zoom, Counter, Download, Captions]}
        zoom={{
          maxZoomPixelRatio: 3,
          zoomInMultiplier: 2,
          scrollToZoom: true,
        }}
        captions={{ showToggle: true }}
        counter={{ container: { style: { top: "unset", bottom: 0 } } }}
        render={{
          slideContainer: ({ slide, children }) => (
            <LightboxSlideOverlay slide={slide}>
              {children}
            </LightboxSlideOverlay>
          ),
        }}
      />

      {/* Walkthrough Video Lightbox */}
      {walkthrough.type === "video" && (
        <Lightbox
          open={walkthroughOpen}
          close={() => setWalkthroughOpen(false)}
          slides={walkthroughSlides}
          className="font-jost"
          plugins={[Video, Fullscreen, Captions]}
          video={{ autoPlay: true }}
        />
      )}
    </section>
  );
}
