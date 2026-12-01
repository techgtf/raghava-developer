"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger, registerGSAP } from "@/website/utils/gsap";
import Watermark from "@/website/components/common/Watermark";

export interface AmenityItem {
  id: string;
  label: string;
  image: string;
  alt?: string;
  watermark?: string;
}

export interface AmenitiesOverviewImages {
  left: string;
  top: string;
  bottom: string;
}
export interface AmenitiesTexts {
  left: string;
  top: string;
  bottom: string;
}

export interface AmenitiesProps {
  headingLine1: string;
  headingLine2: string;
  cursiveText: string;
  description: string;
  overviewImages: AmenitiesOverviewImages;
  altTexts?: AmenitiesTexts;
  watermarks?: AmenitiesTexts;
  amenities: AmenityItem[];
  endingHeading?: string;
}

export default function Amenities({
  headingLine1,
  headingLine2,
  cursiveText,
  description,
  overviewImages,
  altTexts,
  watermarks,
  amenities,
  endingHeading,
}: AmenitiesProps) {
  const sectionRef = useRef<HTMLElement>(null);

  // Overview refs (entrance + exit)
  const overviewWrapRef = useRef<HTMLDivElement>(null);
  const overviewImgLeftRef = useRef<HTMLDivElement>(null);
  const overviewImgTopRef = useRef<HTMLDivElement>(null);
  const overviewImgBottomRef = useRef<HTMLDivElement>(null);
  const overviewHeadingRef = useRef<HTMLDivElement>(null);
  const overviewDescRef = useRef<HTMLParagraphElement>(null);

  // Active amenity card refs (entry from right + scroll zoom to center)
  const activeCardStageRef = useRef<HTMLDivElement>(null);
  const activeCardEntryRef = useRef<HTMLDivElement>(null);
  const centerSlideRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Gallery UI refs (tabs top-to-bottom, next preview from right, controls from bottom)
  const tabsWrapRef = useRef<HTMLDivElement>(null);
  const tabsListRef = useRef<HTMLUListElement>(null);
  const tabItemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const nextPreviewRef = useRef<HTMLDivElement>(null);
  const nextPreviewInnerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const endingHeadingRef = useRef<HTMLDivElement>(null);

  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const amenityScrollOffsetsRef = useRef<number[]>([]);
  const isGalleryVisibleRef = useRef(false);
  const prevIndexRef = useRef(0);
  const isProgrammaticScrollRef = useRef(false);
  const [scrollDir, setScrollDir] = useState<"up" | "down">("down");
  const programmaticTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    registerGSAP();

    if (!amenities.length) return;

    let ctx: gsap.Context | undefined;
    let cancelled = false;

    document.fonts.ready.then(() => {
      if (cancelled || !sectionRef.current) return;

      ctx = gsap.context(() => {
        const getOverviewCardPos = () => {
          const w = window.innerWidth;
          if (w >= 1024) {
            return {
              x: w * 0.375,
              y: -window.innerHeight * 0.04,
              scale: 0.45,
            };
          }
          if (w >= 768) {
            const stageWidth =
              activeCardStageRef.current?.offsetWidth || w * 0.62;
            return {
              x: w * 0.325,
              y: -window.innerHeight * 0.16,
              scale: (w * 0.25) / stageWidth,
            };
          }
          return {
            x: w * 0.29,
            y: -window.innerHeight * 0.175,
            scale: 0.44,
          };
        };

        // 1. Scrubbed zoom-out on overview images as section enters viewport
        gsap.fromTo(
          [
            overviewImgLeftRef.current,
            overviewImgTopRef.current,
            overviewImgBottomRef.current,
          ],
          { scale: 1.25 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 85%",
              end: "top top",
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          },
        );

        // 2. Pinned scroll timeline:
        //    - Content reveals left-to-right via clip-path
        //    - First amenity (1.png) slides in from outside the right edge of the viewport (no fade)
        //    - Overview fades out while 1.png zooms into the center
        //    - Simultaneously: left tabs (clip top->bottom), next preview (from right), prev/next buttons (from bottom)
        //    - Subsequent scroll steps cycle through amenities
        const scrollTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: () =>
              `+=${(amenities.length + (endingHeading ? 4 : 3)) * window.innerHeight * 0.95}`,
            pin: true,
            scrub: 0.5,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              setScrollDir(self.direction === -1 ? "up" : "down");
              if (isProgrammaticScrollRef.current) return;

              const progress = self.progress;
              const offsets = amenityScrollOffsetsRef.current;
              if (!offsets.length) return;

              if (progress < offsets[0]) {
                if (isGalleryVisibleRef.current) {
                  centerSlideRefs.current.forEach((el, idx) => {
                    if (!el) return;
                    gsap.killTweensOf(el);
                    gsap.set(el, {
                      opacity: idx === 0 ? 1 : 0,
                      x: 0,
                      y: 0,
                      scale: 1,
                      zIndex: idx === 0 ? 10 : 0,
                      clearProps: "clipPath",
                    });
                  });
                  if (nextPreviewInnerRef.current) {
                    gsap.killTweensOf(nextPreviewInnerRef.current);
                    gsap.set(nextPreviewInnerRef.current, { x: 0, opacity: 1 });
                  }
                }
                isGalleryVisibleRef.current = false;
                prevIndexRef.current = 0;
                setActiveIndex((prev) => (prev !== 0 ? 0 : prev));
                return;
              }

              isGalleryVisibleRef.current = true;
              let current = 0;
              for (let i = 0; i < offsets.length; i++) {
                if (progress >= offsets[i] - 0.015) {
                  current = i;
                }
              }
              setActiveIndex((prev) => (prev !== current ? current : prev));
            },
          },
        });

        scrollTriggerRef.current = scrollTl.scrollTrigger ?? null;

        // Initial hidden/offset states before pinned scroll begins
        gsap.set(overviewHeadingRef.current, {
          clipPath: "inset(-50% 100% -50% -30%)",
        });
        gsap.set(overviewDescRef.current, {
          clipPath: "inset(0% 100% 0% 0%)",
        });
        gsap.set(activeCardEntryRef.current, {
          x: window.innerWidth < 1024 ? "120vw" : "60vw",
        });

        // Initial resting state of activeCardStageRef (right-side thumbnail in overview)
        gsap.set(activeCardStageRef.current, getOverviewCardPos());

        gsap.set(tabsWrapRef.current, {
          clipPath: "inset(0% 0% 100% 0%)",
        });
        gsap.set(nextPreviewRef.current, {
          x: "20vw",
          opacity: 0,
        });
        gsap.set(controlsRef.current, {
          y: "18vh",
          opacity: 0,
        });
        if (endingHeadingRef.current) {
          gsap.set(endingHeadingRef.current, {
            opacity: 0,
            y: 30,
            scale: 0.96,
            pointerEvents: "none",
          });
        }

        // Step A0: Reveal overview content (L->R) and slide 1.png in from right
        scrollTl
          .to(overviewHeadingRef.current, {
            clipPath: "inset(-50% -50% -50% -30%)",
            duration: 0.9,
            ease: "power2.out",
          })
          .to(
            overviewDescRef.current,
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.8,
              ease: "power2.out",
            },
            "<+0.1",
          )
          .to(
            activeCardEntryRef.current,
            {
              x: 0,
              duration: 0.9,
              ease: "power3.out",
            },
            "-=0.3",
          )
          .to({}, { duration: 0.25 });

        // Step A: Fade out overview + zoom active amenity to center
        const zoomCenterLabel = "zoomCenter";
        scrollTl.addLabel(zoomCenterLabel);

        scrollTl
          .to(
            overviewWrapRef.current,
            {
              opacity: 0,
              scale: 0.96,
              duration: 1.0,
              ease: "power2.inOut",
              pointerEvents: "none",
            },
            zoomCenterLabel,
          )
          .fromTo(
            activeCardStageRef.current,
            {
              x: () => getOverviewCardPos().x,
              y: () => getOverviewCardPos().y,
              scale: () => getOverviewCardPos().scale,
            },
            {
              x: 0,
              y: 0,
              scale: 1,
              duration: 1.1,
              ease: "power2.inOut",
            },
            zoomCenterLabel,
          );

        // Brief hold at centered amenity (Image 4 state)
        scrollTl.to({}, { duration: 0.25 });

        // Step B: All 3 gallery reveals run simultaneously (Image 5 state)
        const galleryRevealLabel = "galleryReveal";
        scrollTl.addLabel(galleryRevealLabel);

        scrollTl
          .fromTo(
            tabsWrapRef.current,
            { clipPath: "inset(0% 0% 100% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.9,
              ease: "power2.out",
            },
            galleryRevealLabel,
          )
          .fromTo(
            nextPreviewRef.current,
            { x: "20vw", opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.9,
              ease: "power2.out",
            },
            galleryRevealLabel,
          )
          .fromTo(
            controlsRef.current,
            { y: "18vh", opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.9,
              ease: "power2.out",
            },
            galleryRevealLabel,
          );

        // Step C: Scroll slots for each amenity
        const stepTimes: number[] = [];
        amenities.forEach((_, idx) => {
          stepTimes.push(scrollTl.duration());
          scrollTl.to({}, { duration: idx === 0 ? 0.55 : 0.75 });
        });

        // Step D: Fade out gallery and reveal centered ending heading
        if (endingHeading && endingHeadingRef.current) {
          const endingLabel = "endingHeading";
          scrollTl.addLabel(endingLabel);

          const fadeTargets = [
            activeCardStageRef.current,
            tabsWrapRef.current,
            nextPreviewRef.current,
            controlsRef.current,
          ].filter(Boolean);

          scrollTl
            .to(
              fadeTargets,
              {
                opacity: 0,
                scale: 0.96,
                duration: 0.75,
                ease: "power2.inOut",
                pointerEvents: "none",
              },
              endingLabel,
            )
            .to(
              endingHeadingRef.current,
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.85,
                ease: "power2.out",
                pointerEvents: "auto",
              },
              `${endingLabel}+=0.25`,
            )
            .to({}, { duration: 0.6 });
        }

        const totalDuration = scrollTl.duration() || 1;
        amenityScrollOffsetsRef.current = stepTimes.map(
          (time) => time / totalDuration,
        );
      }, sectionRef);

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      scrollTriggerRef.current = null;
      if (programmaticTimerRef.current) {
        clearTimeout(programmaticTimerRef.current);
      }
      ctx?.revert();
    };
  }, [amenities, endingHeading]);

  // Animate amenity switch: outgoing zoomed-in image fades out while
  // incoming next image zooms in from the right preview position to the center
  useEffect(() => {
    const prevIdx = prevIndexRef.current;
    if (prevIdx === activeIndex) return;
    prevIndexRef.current = activeIndex;

    const outgoingEl = centerSlideRefs.current[prevIdx];
    const incomingEl = centerSlideRefs.current[activeIndex];
    if (!incomingEl) return;

    // Reset any non-involved slides immediately and kill leftover tweens
    centerSlideRefs.current.forEach((el, idx) => {
      if (!el || idx === prevIdx || idx === activeIndex) return;
      gsap.killTweensOf(el);
      gsap.set(el, {
        opacity: 0,
        x: 0,
        y: 0,
        scale: 1,
        zIndex: 0,
        clearProps: "clipPath",
      });
    });

    if (!isGalleryVisibleRef.current) {
      if (outgoingEl) {
        gsap.killTweensOf(outgoingEl);
        gsap.set(outgoingEl, {
          opacity: 0,
          x: 0,
          y: 0,
          scale: 1,
          zIndex: 0,
          clearProps: "clipPath",
        });
      }
      gsap.killTweensOf(incomingEl);
      gsap.set(incomingEl, {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        zIndex: 10,
        clearProps: "clipPath",
      });
      return;
    }

    // Determine direction (accounting for wrap-around)
    const lastIdx = amenities.length - 1;
    const isForward =
      prevIdx === lastIdx && activeIndex === 0
        ? true
        : prevIdx === 0 && activeIndex === lastIdx
          ? false
          : activeIndex > prevIdx;

    // Mobile (< 1024px): directional clip-path reveal animation
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      if (outgoingEl) {
        gsap.killTweensOf(outgoingEl);
        gsap.set(outgoingEl, {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          zIndex: 10,
          clearProps: "clipPath",
        });
      }

      gsap.killTweensOf(incomingEl);
      gsap.fromTo(
        incomingEl,
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          zIndex: 20,
          clipPath: isForward ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)",
        },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.55,
          ease: "power2.inOut",
          overwrite: true,
          onComplete: () => {
            if (outgoingEl) {
              gsap.set(outgoingEl, { opacity: 0, zIndex: 0 });
            }
            gsap.set(incomingEl, { zIndex: 10, clearProps: "clipPath" });
          },
        },
      );
      return;
    }

    // Compute exact delta from right-side next preview to center stage
    let previewX: number | string = "22vw";
    let previewY = 0;
    let previewScale = 0.46;

    const stageEl = activeCardStageRef.current;
    const previewEl = nextPreviewRef.current;
    const previewInnerEl = nextPreviewInnerRef.current;
    if (stageEl && previewEl) {
      const stageRect = stageEl.getBoundingClientRect();
      const previewRect = previewEl.getBoundingClientRect();
      if (stageRect.width > 0 && previewRect.width > 0) {
        previewX =
          previewRect.left +
          previewRect.width / 2 -
          (stageRect.left + stageRect.width / 2);
        previewY =
          previewRect.top +
          previewRect.height / 2 -
          (stageRect.top + stageRect.height / 2);
        previewScale = previewRect.width / stageRect.width;
      }
    }

    if (isForward) {
      // Forward: outgoing center image fades out; incoming zooms in from right preview
      if (outgoingEl) {
        gsap.killTweensOf(outgoingEl);
        gsap.set(outgoingEl, { x: 0, y: 0, scale: 1, zIndex: 10 });
        gsap.to(outgoingEl, {
          opacity: 0,
          duration: 0.65,
          ease: "power2.out",
          overwrite: true,
        });
      }

      gsap.killTweensOf(incomingEl);
      gsap.fromTo(
        incomingEl,
        {
          x: previewX,
          y: previewY,
          scale: previewScale,
          opacity: 1,
          zIndex: 20,
        },
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.95,
          ease: "power3.out",
          overwrite: true,
          onComplete: () => {
            gsap.set(incomingEl, { zIndex: 10, clearProps: "x,y,scale" });
            if (outgoingEl) {
              gsap.set(outgoingEl, { opacity: 0, zIndex: 0 });
            }
          },
        },
      );

      if (previewInnerEl) {
        gsap.killTweensOf(previewInnerEl);
        gsap.fromTo(
          previewInnerEl,
          { x: "6vw", opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.7,
            delay: 0.15,
            ease: "power2.out",
            overwrite: true,
          },
        );
      }
    } else {
      // Backward (reverted): incoming fades in at center; outgoing zooms back to right preview
      gsap.killTweensOf(incomingEl);
      gsap.fromTo(
        incomingEl,
        { x: 0, y: 0, scale: 1, opacity: 0, zIndex: 10 },
        {
          opacity: 1,
          duration: 0.65,
          ease: "power2.out",
          overwrite: true,
        },
      );

      if (previewInnerEl) {
        gsap.killTweensOf(previewInnerEl);
        gsap.to(previewInnerEl, {
          x: "20vw",
          duration: 0.45,
          ease: "power2.in",
          overwrite: true,
        });
      }

      if (outgoingEl) {
        gsap.killTweensOf(outgoingEl);
        gsap.fromTo(
          outgoingEl,
          { x: 0, y: 0, scale: 1, opacity: 1, zIndex: 20 },
          {
            x: previewX,
            y: previewY,
            scale: previewScale,
            opacity: 1,
            duration: 0.95,
            ease: "power3.out",
            overwrite: true,
            onComplete: () => {
              if (previewInnerEl) {
                gsap.set(previewInnerEl, { x: 0, opacity: 1 });
              }
              gsap.set(outgoingEl, {
                opacity: 0,
                x: 0,
                y: 0,
                scale: 1,
                zIndex: 0,
              });
            },
          },
        );
      } else if (previewInnerEl) {
        gsap.set(previewInnerEl, { x: 0, opacity: 1 });
      }
    }
  }, [activeIndex, amenities.length]);

  // Keep active amenity tab scrolled into view inside the tabs list
  useEffect(() => {
    const listEl = tabsListRef.current;
    const activeEl = tabItemRefs.current[activeIndex];
    if (!listEl || !activeEl) return;

    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      if (listEl.scrollWidth <= listEl.clientWidth) return;
      const targetScrollLeft =
        activeEl.offsetLeft - listEl.clientWidth / 2 + activeEl.offsetWidth / 2;
      listEl.scrollTo({
        left: Math.max(0, targetScrollLeft),
        behavior: "smooth",
      });
      return;
    }

    if (listEl.scrollHeight <= listEl.clientHeight) return;
    const targetScrollTop =
      activeEl.offsetTop - listEl.clientHeight / 2 + activeEl.offsetHeight / 2;

    listEl.scrollTo({
      top: Math.max(0, targetScrollTop),
      behavior: "smooth",
    });
  }, [activeIndex]);

  const navigateToAmenity = useCallback(
    (targetIndex: number) => {
      if (!amenities.length) return;
      const wrapped =
        ((targetIndex % amenities.length) + amenities.length) %
        amenities.length;

      // Ensure gallery is marked visible so animation runs even if clicked from overview
      isGalleryVisibleRef.current = true;
      isProgrammaticScrollRef.current = true;

      if (programmaticTimerRef.current) {
        clearTimeout(programmaticTimerRef.current);
      }
      programmaticTimerRef.current = setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 1400);

      setActiveIndex(wrapped);

      const st = scrollTriggerRef.current;
      const offsets = amenityScrollOffsetsRef.current;
      if (st && offsets[wrapped] !== undefined) {
        const targetProgress = Math.min(offsets[wrapped] + 0.02, 0.995);
        const targetY = st.start + (st.end - st.start) * targetProgress;

        if (typeof window !== "undefined" && window.lenisInstance) {
          window.lenisInstance.scrollTo(targetY, {
            duration: 1.2,
            easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            onComplete: () => {
              isProgrammaticScrollRef.current = false;
            },
          });
        } else if (typeof window !== "undefined") {
          window.scrollTo({
            top: targetY,
            behavior: "smooth",
          });
        }
      }
    },
    [amenities.length],
  );

  const skipAmenities = useCallback(() => {
    const st = scrollTriggerRef.current;
    if (!st) return;

    // Scrolling down -> skip past the section; scrolling up -> jump back to its start
    const targetY = scrollDir === "up" ? Math.max(0, st.start - 2) : st.end + 2;

    if (typeof window !== "undefined" && window.lenisInstance) {
      window.lenisInstance.scrollTo(targetY, {
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
    } else if (typeof window !== "undefined") {
      window.scrollTo({
        top: targetY,
        behavior: "smooth",
      });
    }
  }, [scrollDir]);

  const nextIndex = amenities.length ? (activeIndex + 1) % amenities.length : 0;

  return (
    <div className="relative w-full">
      <section
        ref={sectionRef}
        className="relative w-full h-screen overflow-hidden bg-[#F8F5EE] text-[#1D1D1B] select-none"
      >
        {/* OVERVIEW LAYER (Images 1, 2, 3) */}
        <div
          ref={overviewWrapRef}
          className="absolute inset-0 z-10 pointer-events-none"
        >
          {/* Left large overview image */}
          <div className="absolute left-0 top-[6%] sm:top-[8%] lg:top-[17%] w-[52vw] sm:w-[44vw] lg:w-[35.5vw] h-[30vh] sm:h-[34vh] lg:h-[65vh] overflow-hidden">
            <div ref={overviewImgLeftRef} className="relative w-full h-full">
              <Image
                src={overviewImages.left}
                alt={altTexts?.left || "Clubhouse architecture overview"}
                fill
                sizes="(max-width: 1024px) 52vw, 36vw"
                className="object-cover"
                priority
              />
              {watermarks?.left && (
                <Watermark
                  label={watermarks.left}
                  position="bottom-3 right-3 sm:bottom-5 sm:right-5"
                />
              )}
            </div>
          </div>

          {/* Top-right overview image */}
          <div className="absolute right-[5vw] lg:right-auto lg:left-[59.5%] top-0 w-[32vw] sm:w-[25vw] lg:w-[14vw] h-[17vh] sm:h-[20vh] lg:h-[25vh] overflow-hidden">
            <div ref={overviewImgTopRef} className="relative w-full h-full">
              <Image
                src={overviewImages.top}
                alt={altTexts?.top || "Swimming pool overview"}
                fill
                sizes="(max-width: 1024px) 32vw, 15vw"
                className="object-cover"
                priority
              />
              {watermarks?.top && (
                <Watermark
                  label={watermarks.top}
                  position="bottom-2 right-2 sm:bottom-3 sm:right-3"
                />
              )}
            </div>
          </div>

          {/* Bottom-center overview image */}
          <div className="absolute left-[5vw] sm:left-[10%] lg:left-[47.5%] bottom-0 w-[42vw] sm:w-[32vw] lg:w-[18vw] h-[24vh] sm:h-[24vh] lg:h-[32.5vh] overflow-hidden">
            <div ref={overviewImgBottomRef} className="relative w-full h-full">
              <Image
                src={overviewImages.bottom}
                alt={altTexts?.bottom || "Arrival court overview"}
                fill
                sizes="(max-width: 1024px) 42vw, 18vw"
                className="object-cover"
                priority
              />
              {watermarks?.bottom && (
                <Watermark
                  label={watermarks.bottom}
                  position="bottom-2 right-2 sm:bottom-3 sm:right-3"
                />
              )}
            </div>
          </div>

          {/* Center-right heading & cursive script */}
          <div
            ref={overviewHeadingRef}
            className="absolute left-[5vw] lg:left-[44.5%] top-[47%] sm:top-[48%] lg:top-[30.5%] max-w-[90vw] lg:max-w-none"
          >
            <h2 className="font-ramillas uppercase text-[clamp(1.45rem,5.8vw,2.35rem)] lg:text-[clamp(1.5rem,2.65vw,44px)] leading-[1.08] text-[#252824] font-normal mt-3">
              <span className="block whitespace-nowrap">{headingLine1}</span>
              <span className="block whitespace-nowrap pl-[14%] md:pl-[26%] lg:pl-[35%] mt-0.5">
                {headingLine2}
              </span>
            </h2>
            <span className="block font-altesse text-primary text-[clamp(3rem,12.5vw,5rem)] lg:text-[clamp(3.2rem,6.8vw,136px)] leading-none -mt-[0.25em] md:-mt-[0.12em] lg:-mt-[0.25em] -ml-[0.12em]">
              {cursiveText}
            </span>
          </div>

          {/* Bottom-right description */}
          <p
            ref={overviewDescRef}
            className="absolute left-[51vw] right-[5vw] sm:left-[46vw] lg:left-[68.5%] lg:right-auto bottom-[5%] sm:bottom-[6%] lg:bottom-[11.5%] lg:max-w-[285px] font-jost text-[12px] sm:text-[13px] leading-[1.5] font-light lg:leading-5.5 text-[#252824]"
          >
            {description}
          </p>
        </div>

        {/* CENTER ACTIVE AMENITY STAGE (starts on right in overview, zooms to center on scroll) */}
        <div className="absolute left-1/2 top-[52%] md:top-[52%] lg:top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-[72vw] sm:w-[48vw] md:w-[min(62vw,48vh)] lg:w-[30vw] max-w-[450px] md:max-w-[520px] lg:max-w-[450px] aspect-[3/3.7]">
          <div ref={activeCardStageRef} className="relative w-full h-full">
            <div ref={activeCardEntryRef} className="relative w-full h-full">
              {amenities.map((item, idx) => (
                <div
                  key={item.id}
                  ref={(el) => {
                    centerSlideRefs.current[idx] = el;
                  }}
                  style={{
                    opacity: idx === 0 ? 1 : 0,
                    zIndex: idx === 0 ? 10 : 0,
                  }}
                  className="absolute inset-0 overflow-hidden"
                >
                  <Image
                    src={item.image}
                    alt={item.alt || item.label}
                    fill
                    sizes="(max-width: 1024px) 62vw, 32vw"
                    className="object-cover"
                    priority={idx === 0}
                    loading="eager"
                  />
                  {item.watermark && (
                    <Watermark
                      label={item.watermark}
                      position="bottom-3 right-3 sm:bottom-5 sm:right-5"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* GALLERY LAYER: LEFT TABS + RIGHT NEXT PREVIEW + BOTTOM-RIGHT PREV/NEXT */}
        <div className="absolute inset-0 z-30 pointer-events-none">
          {/* Left Tabs (horizontal scrollable strip on mobile/tablet, vertical scrollable list on desktop) */}
          <div
            ref={tabsWrapRef}
            className="absolute left-0 right-0 px-4 top-[13%] sm:top-[12%] lg:left-[3.8vw] lg:right-auto lg:px-0 lg:top-1/2 lg:-translate-y-1/2 pointer-events-auto"
          >
            <ul
              ref={tabsListRef}
              data-lenis-prevent
              className="relative flex flex-row flex-nowrap items-center justify-start gap-x-5 overflow-x-auto overscroll-contain py-1.5 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-col lg:items-start lg:gap-4 lg:max-h-[72vh] lg:overflow-y-auto lg:overflow-x-visible lg:py-0 lg:px-0 lg:pr-1"
            >
              {amenities.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li
                    key={item.id}
                    ref={(el) => {
                      tabItemRefs.current[idx] = el;
                    }}
                    className="shrink-0"
                  >
                    <button
                      type="button"
                      onClick={() => navigateToAmenity(idx)}
                      className={`font-ramillas uppercase whitespace-nowrap text-center lg:text-left text-[13px] sm:text-[16px] lg:text-[22px] xl:text-[30px] transition-colors duration-300 font-medium ${
                        isActive
                          ? "text-[#1D1D1B]"
                          : "text-[#1D1D1B]/18 hover:text-[#1D1D1B]/55"
                      }`}
                    >
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Right Next Amenity Preview */}
          {amenities[nextIndex] && (
            <div
              ref={nextPreviewRef}
              onClick={() => navigateToAmenity(nextIndex)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigateToAmenity(nextIndex);
                }
              }}
              aria-label={`Next amenity: ${amenities[nextIndex].label}`}
              className="hidden lg:block absolute right-[4.5vw] top-1/2 -translate-y-1/2 w-[13.8vw] max-w-[210px] aspect-[3/3.6] cursor-pointer pointer-events-auto"
            >
              <div ref={nextPreviewInnerRef} className="relative w-full h-full">
                {amenities.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`absolute inset-0 overflow-hidden transition-opacity duration-500 ease-out ${
                      idx === nextIndex
                        ? "opacity-100"
                        : "opacity-0 pointer-events-none"
                    }`}
                  >
                    <Image
                      src={item.image}
                      alt={item.alt || `Preview ${item.label}`}
                      fill
                      sizes="15vw"
                      className="object-cover"
                    />
                    {item.watermark && (
                      <Watermark
                        label={item.watermark}
                        position="bottom-2 right-2"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom-Right Prev / Next Buttons */}
          <div
            ref={controlsRef}
            className="absolute left-1/2 -translate-x-1/2 bottom-[5%] lg:left-auto lg:translate-x-0 lg:right-[4.5vw] lg:bottom-[9%] flex items-center gap-3 pointer-events-auto"
          >
            <button
              type="button"
              onClick={() => navigateToAmenity(activeIndex - 1)}
              className="w-12 h-12 lg:w-14 lg:h-14 rounded-full border border-[#252824]/55 flex items-center justify-center font-jost text-[10px] lg:text-[13px] uppercase text-[#252824] hover:bg-[#252824] hover:text-[#F8F5EE] transition-colors duration-300"
            >
              PREV
            </button>
            <button
              type="button"
              onClick={() => navigateToAmenity(activeIndex + 1)}
              className="w-12 h-12 lg:w-14 lg:h-14 rounded-full border border-[#252824]/55 flex items-center justify-center font-jost text-[10px] lg:text-[13px] uppercase text-[#252824] hover:bg-[#252824] hover:text-[#F8F5EE] transition-colors duration-300"
            >
              NEXT
            </button>
            <button
              type="button"
              onClick={skipAmenities}
              className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-primary text-[#F8F5EE] hover:bg-primary/90 flex items-center justify-center font-jost text-[10px] lg:text-[13px] uppercase transition-colors duration-300 cursor-pointer"
            >
              <span className="relative block h-[1.2em] w-full overflow-hidden text-center leading-[1.2em]">
                <span
                  className={`absolute inset-0 transition-all duration-500 ease-out ${
                    scrollDir === "up" ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100"
                  }`}
                >
                  SKIP
                </span>
                <span
                  className={`absolute inset-0 transition-all duration-500 ease-out ${
                    scrollDir === "up" ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
                  }`}
                >
                  BACK
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* ENDING HEADING (shown centered after all amenities end) */}
        {endingHeading && (
          <div
            ref={endingHeadingRef}
            className="absolute inset-0 z-40 flex items-center justify-center px-6 pointer-events-none"
          >
            <h3 className="font-ramillas text-center text-[clamp(1.6rem,4.5vw,3.5rem)] leading-[1.2] text-[#252824] font-normal max-w-[90vw] lg:max-w-[55vw]">
              {endingHeading}
            </h3>

            {/* Bottom-right "Scroll down" cue */}
            <button
              type="button"
              onClick={() => {
                const st = scrollTriggerRef.current;
                if (!st) return;
                const targetY = st.end + 2;
                if (window.lenisInstance) {
                  window.lenisInstance.scrollTo(targetY, {
                    duration: 1.2,
                    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                  });
                } else {
                  window.scrollTo({ top: targetY, behavior: "smooth" });
                }
              }}
              className="absolute right-[4.5vw] bottom-[5%] lg:bottom-[9%] flex items-center gap-2 font-jost text-[10px] md:text-sm lg:leading-6.5 leading-normal uppercase text-[#252824] cursor-pointer"
            >
              <span>SCROLL</span>
              <svg
                className="w-3.5 h-3.5 stroke-current animate-bounce"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3v18M5.5 14.5 12 21l6.5-6.5"
                />
              </svg>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
