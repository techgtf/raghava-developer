"use client";

import React, { useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger, registerGSAP } from "@/website/utils/gsap";
import useZoomOut from "@/website/hooks/useZoomOut";
import useScrollDirection from "@/website/hooks/useScrollDirection";
import {
  lenis,
  stopLenis,
  startLenis,
} from "@/website/components/SmoothScroll";
import ScrollDownIndicator from "../common/ScrollDownIndicator";

export interface HomeTestimonialsData {
  message: string;
  name: string;
}

export interface HomeTestimonialsProps {
  testimonials?: HomeTestimonialsData[];
  className?: string;
}

const FRAME_COUNT = 193;
const getFrameSrc = (index: number) => `/home/testimonials/${index + 1}.webp`;

// Target playback speed: 32fps yields ~7.5s for 240 frames (cinematic)
const TARGET_FPS = 32;
const INTRO_DURATION = Math.max(
  2.1,
  Number((FRAME_COUNT / TARGET_FPS).toFixed(1)),
);

// Module-level persistent frame cache across re-renders & navigations
const globalTestimonialFrames: (HTMLImageElement | null)[] = new Array(
  FRAME_COUNT,
).fill(null);

// In-flight tracking to strictly prevent duplicate image downloads
const inFlightFrameLoads = new Set<number>();
const preloadQueue: number[] = [];
let activePreloadConcurrency = 0;

// Listeners to notify active canvas renderers when an in-flight frame completes decoding
const frameLoadedListeners = new Set<(loadedIndex: number) => void>();

/**
 * Proactively preloads all 240 testimonial frames in the background.
 * Uses HTTP/2 concurrent loading, prioritized batching, and async GPU image decoding
 * with duplicate-request prevention.
 */
export const startPreloadTestimonialFrames = (concurrency = 8) => {
  if (typeof window === "undefined") return;

  for (let i = 0; i < FRAME_COUNT; i++) {
    if (!globalTestimonialFrames[i] && !inFlightFrameLoads.has(i)) {
      if (!preloadQueue.includes(i)) {
        preloadQueue.push(i);
      }
    }
  }

  const maxConcurrency = Math.max(concurrency, 6);

  const pumpQueue = () => {
    while (
      activePreloadConcurrency < maxConcurrency &&
      preloadQueue.length > 0
    ) {
      const frameIdx = preloadQueue.shift();
      if (frameIdx === undefined) break;

      if (
        globalTestimonialFrames[frameIdx]?.complete &&
        globalTestimonialFrames[frameIdx]!.naturalWidth > 0
      ) {
        continue;
      }

      inFlightFrameLoads.add(frameIdx);
      activePreloadConcurrency++;

      const img = new window.Image();
      img.decoding = "async";
      if (frameIdx < 40 && "fetchPriority" in img) {
        img.fetchPriority = "high";
      }

      const onDone = () => {
        globalTestimonialFrames[frameIdx] = img;
        inFlightFrameLoads.delete(frameIdx);
        activePreloadConcurrency--;
        frameLoadedListeners.forEach((listener) => listener(frameIdx));
        pumpQueue();
      };

      img.onload = () => {
        if (img.decode) {
          img.decode().then(onDone).catch(onDone);
        } else {
          onDone();
        }
      };

      img.onerror = () => {
        inFlightFrameLoads.delete(frameIdx);
        activePreloadConcurrency--;
        pumpQueue();
      };

      img.src = getFrameSrc(frameIdx);
    }
  };

  pumpQueue();
};

export default function HomeTestimonials({
  testimonials = [],
  className = "",
}: HomeTestimonialsProps) {
  const { containerRef, imageRef: canvasRef } = useZoomOut<
    HTMLDivElement,
    HTMLCanvasElement
  >({
    initialScale: 1.4,
    finalScale: 1,
    start: "top bottom",
    end: "center center",
    scrub: true,
  });

  // Keep useScrollDirection to control logo hide/show on scroll
  const { isUp } = useScrollDirection();

  const contentWrapperRef = useRef<HTMLDivElement>(null);
  const quoteRefs = useRef<(HTMLDivElement | null)[]>([]);
  const counterRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Skip button refs
  const skipButtonRef = useRef<HTMLDivElement>(null);
  const skipTextRef = useRef<HTMLSpanElement>(null);
  const skipIconRef = useRef<SVGSVGElement>(null);
  const handleSkipRef = useRef<() => void>(() => {});

  const currentFrameRef = useRef<number>(0);
  const lastRenderedFrame = useRef<number>(-1);

  // Stabilize items to prevent unnecessary GSAP re-creations on parent re-renders
  const items = useMemo(() => {
    return testimonials && testimonials.length > 0 ? testimonials : [];
  }, [testimonials]);

  useEffect(() => {
    registerGSAP();

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    // 1. High-Performance Frame Renderer with fixed fallback logic
    const renderFrame = (index: number) => {
      currentFrameRef.current = index;
      if (!canvas) return;

      // Skip redundant redraw if the exact frame is already displayed
      if (index === lastRenderedFrame.current) return;

      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      if (canvasWidth === 0 || canvasHeight === 0) return;

      let img = globalTestimonialFrames[index];
      const isExactFrame = !!(img && img.complete && img.naturalWidth > 0);

      // If exact frame is not yet decoded, find closest loaded neighbor
      if (!isExactFrame) {
        for (let i = index - 1; i >= 0; i--) {
          const candidate = globalTestimonialFrames[i];
          if (candidate?.complete && candidate.naturalWidth > 0) {
            img = candidate;
            break;
          }
        }
        if (!img || !img.complete || img.naturalWidth === 0) {
          for (let i = index + 1; i < FRAME_COUNT; i++) {
            const candidate = globalTestimonialFrames[i];
            if (candidate?.complete && candidate.naturalWidth > 0) {
              img = candidate;
              break;
            }
          }
        }
      }

      if (!img || !img.complete || img.naturalWidth === 0) return;

      // Only mark lastRenderedFrame as done if it was the exact target frame.
      // If a fallback was drawn, leave as -1 so the exact frame repaints once decoded.
      lastRenderedFrame.current = isExactFrame ? index : -1;

      const imgWidth = img.naturalWidth;
      const imgHeight = img.naturalHeight;
      if (imgWidth === 0 || imgHeight === 0) return;

      const hRatio = canvasWidth / imgWidth;
      const vRatio = canvasHeight / imgHeight;
      const ratio = Math.max(hRatio, vRatio);

      const destWidth = imgWidth * ratio;
      const destHeight = imgHeight * ratio;
      const destX = (canvasWidth - destWidth) / 2;
      const destY = (canvasHeight - destHeight) / 2;

      ctx.drawImage(
        img,
        0,
        0,
        imgWidth,
        imgHeight,
        destX,
        destY,
        destWidth,
        destHeight,
      );
    };

    // Auto-heal: when an in-flight frame finishes loading, repaint immediately if it's current
    const onFrameLoaded = (loadedIdx: number) => {
      if (currentFrameRef.current === loadedIdx) {
        lastRenderedFrame.current = -1;
        renderFrame(loadedIdx);
      }
    };
    frameLoadedListeners.add(onFrameLoaded);

    // 2. Responsive Canvas Sizing (caps DPR at 2 for optimal performance)
    const handleResize = () => {
      if (!container || !canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(container.clientWidth * dpr);
      const targetH = Math.round(container.clientHeight * dpr);

      if (targetW === 0 || targetH === 0) return;

      // Only resize backing store buffer if dimensions actually changed
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        lastRenderedFrame.current = -1;
        renderFrame(currentFrameRef.current);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize, { passive: true });

    // 3. Ensure first frame is loaded for instantaneous visual display
    if (!globalTestimonialFrames[0]) {
      const firstImg = new window.Image();
      firstImg.decoding = "async";
      if ("fetchPriority" in firstImg) {
        firstImg.fetchPriority = "high";
      }
      firstImg.src = getFrameSrc(0);
      const onFirstLoad = () => {
        globalTestimonialFrames[0] = firstImg;
        handleResize();
        lastRenderedFrame.current = -1;
        renderFrame(0);
      };
      if (firstImg.complete) {
        onFirstLoad();
      } else {
        firstImg.onload = onFirstLoad;
      }
    } else {
      renderFrame(0);
    }

    // 4. Background Preloader: Starts in idle time
    let idleId: number | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    if ("requestIdleCallback" in window) {
      idleId = (
        window as unknown as {
          requestIdleCallback: (
            cb: () => void,
            opts?: { timeout: number },
          ) => number;
        }
      ).requestIdleCallback(() => startPreloadTestimonialFrames(8), {
        timeout: 800,
      });
    } else {
      timeoutId = setTimeout(() => startPreloadTestimonialFrames(8), 300);
    }

    // 5. Fallback IntersectionObserver with 2500px margin
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            startPreloadTestimonialFrames(14);
            observer?.disconnect();
          }
        },
        { rootMargin: "2500px 0px" },
      );
      observer.observe(container);
    }

    // Clean refs arrays to match items count
    quoteRefs.current = quoteRefs.current.slice(0, items.length);
    counterRefs.current = counterRefs.current.slice(0, items.length);

    // Active lifecycle handles
    let autoplayTween: gsap.core.Tween | null = null;
    let safetyTimer: ReturnType<typeof setTimeout> | null = null;

    // 6. GSAP MatchMedia Timeline (Preserving Original Reverse Play Logic)
    const mm = gsap.matchMedia();

    mm.add("(min-width: 0px)", () => {
      const N = items.length;
      const frameObj = { frame: 0 };
      let hasAutoplayed = false;
      let isAutoplaying = false;

      const clearSafetyTimer = () => {
        if (safetyTimer) {
          clearTimeout(safetyTimer);
          safetyTimer = null;
        }
      };

      const updateSkipButton = (self: ScrollTrigger) => {
        const btn = skipButtonRef.current;
        const txt = skipTextRef.current;
        const icon = skipIconRef.current;
        if (!btn || !txt || !icon) return;

        const tlTime = masterTl.time();

        // Canvas frames animation runs up to ~0.85s in masterTl before dissolving into quotes
        // Strictly show ONLY while the canvas frames animation is actively playing
        const inFramesZone = self.isActive && tlTime <= 0.85;

        if (inFramesZone) {
          btn.style.opacity = "1";
          btn.style.pointerEvents = "auto";
          btn.style.transform = "translateY(0px)";

          if (self.direction === -1) {
            txt.textContent = "skip";
            icon.style.transform = "rotate(180deg)";
          } else {
            txt.textContent = "skip";
            icon.style.transform = "rotate(0deg)";
          }
        } else {
          btn.style.opacity = "0";
          btn.style.pointerEvents = "none";
          btn.style.transform = "translateY(10px)";
        }
      };

      // Handler for Skip button click (bi-directional: forward past frames or backward to top)
      handleSkipRef.current = () => {
        const st = masterTl.scrollTrigger;
        if (!st) return;

        clearSafetyTimer();
        if (autoplayTween) {
          autoplayTween.kill();
          autoplayTween = null;
        }
        isAutoplaying = false;
        hasAutoplayed = true;
        startLenis();

        const totalDuration = masterTl.duration();
        const BOOK_OPEN_TIME = 1.15;
        const framesEndProgress =
          totalDuration > 0 ? BOOK_OPEN_TIME / totalDuration : 0.2;
        const totalDistance = st.end - st.start;
        const framesEndScroll = st.start + totalDistance * framesEndProgress;

        const isGoingUp =
          st.direction === -1 ||
          (window.scrollY >= framesEndScroll - 50 && st.direction === -1);
        const targetScroll = isGoingUp ? st.start : framesEndScroll;

        const lenisInst = lenis || window.lenisInstance;
        if (lenisInst) {
          lenisInst.scrollTo(targetScroll, {
            duration: 0.8,
            easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          });
        } else {
          window.scrollTo({
            top: targetScroll,
            behavior: "smooth",
          });
        }

        if (skipButtonRef.current) {
          skipButtonRef.current.style.opacity = "0";
          skipButtonRef.current.style.pointerEvents = "none";
        }
      };

      // Pinned master scrub timeline (with original bi-directional scrub & reverse play logic)
      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: () =>
            `+=${Math.max(window.innerHeight * (1.2 + N * 0.85), window.innerHeight * 2.5)}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            updateSkipButton(self);
          },
          onEnter: (self) => {
            updateSkipButton(self);

            if (hasAutoplayed || isAutoplaying) return;
            hasAutoplayed = true;
            isAutoplaying = true;

            const totalDuration = masterTl.duration();
            if (totalDuration <= 0) return;

            // Target progress where the book is fully open and quote 0 is visible
            const BOOK_OPEN_TIME = 1.15;
            const targetProgress = Math.min(1, BOOK_OPEN_TIME / totalDuration);
            const totalDistance = self.end - self.start;
            const targetScroll = self.start + totalDistance * targetProgress;

            stopLenis();

            // Safety unlock timer
            clearSafetyTimer();
            safetyTimer = setTimeout(
              () => {
                if (isAutoplaying) {
                  isAutoplaying = false;
                  startLenis();
                }
              },
              (INTRO_DURATION + 1.5) * 1000,
            );

            const scrollObj = { y: window.scrollY };
            autoplayTween = gsap.to(scrollObj, {
              y: targetScroll,
              duration: INTRO_DURATION,
              ease: "power1.inOut",
              onUpdate: () => {
                const lenisInst = lenis || window.lenisInstance;
                if (lenisInst) {
                  lenisInst.scrollTo(scrollObj.y, {
                    immediate: true,
                    force: true,
                  });
                } else {
                  window.scrollTo(0, scrollObj.y);
                }
                ScrollTrigger.update();
              },
              onComplete: () => {
                clearSafetyTimer();
                autoplayTween = null;
                isAutoplaying = false;
                startLenis();
                if (skipButtonRef.current) {
                  skipButtonRef.current.style.opacity = "0";
                  skipButtonRef.current.style.pointerEvents = "none";
                }
              },
            });
          },
          onLeave: () => {
            if (skipButtonRef.current) {
              skipButtonRef.current.style.opacity = "0";
              skipButtonRef.current.style.pointerEvents = "none";
            }
          },
          onLeaveBack: () => {
            clearSafetyTimer();
            if (autoplayTween) {
              autoplayTween.kill();
              autoplayTween = null;
            }
            isAutoplaying = false;
            hasAutoplayed = false;
            startLenis();
            if (skipButtonRef.current) {
              skipButtonRef.current.style.opacity = "0";
              skipButtonRef.current.style.pointerEvents = "none";
            }
          },
          onEnterBack: (self) => {
            hasAutoplayed = true;
            updateSkipButton(self);
          },
        },
      });

      // Phase 1: Scrub book animation frames (1 -> 240)
      masterTl.to(
        frameObj,
        {
          frame: FRAME_COUNT - 1,
          ease: "none",
          duration: 1.0,
          onUpdate: () => {
            const nextFrame = Math.round(frameObj.frame);
            renderFrame(nextFrame);
          },
        },
        0,
      );

      // Phase 2: Canvas dissolves into parchment texture & Testimonials UI emerges seamlessly
      masterTl.to(
        canvas,
        {
          opacity: 0,
          duration: 0.3,
          ease: "power1.inOut",
        },
        0.85,
      );

      masterTl.fromTo(
        contentWrapperRef.current,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.3,
          ease: "power1.inOut",
        },
        0.85,
      );

      // Initial positions for quotes and counters (masked cut & scroll)
      quoteRefs.current.forEach((el, idx) => {
        if (!el) return;
        if (idx === 0) {
          gsap.set(el, { opacity: 1, yPercent: 0 });
        } else {
          gsap.set(el, { opacity: 0, yPercent: 100 });
        }
      });

      counterRefs.current.forEach((el, idx) => {
        if (!el) return;
        if (idx === 0) {
          gsap.set(el, { opacity: 1, yPercent: 0 });
        } else {
          gsap.set(el, { opacity: 0, yPercent: 100 });
        }
      });

      // Phase 3: Testimonials transition one by one on scroll with synced cut & scroll effect
      const STEP_HOLD = 0.55;
      const STEP_TRANSITION = 0.45;
      let currentTime = 1.05;

      for (let i = 0; i < N - 1; i++) {
        currentTime += STEP_HOLD;

        const currentQuote = quoteRefs.current[i];
        const nextQuote = quoteRefs.current[i + 1];
        const currentCounter = counterRefs.current[i];
        const nextCounter = counterRefs.current[i + 1];

        // Simultaneously synced: prev goes up (-100%), next enters from bottom (100% -> 0)
        if (currentQuote) {
          masterTl.to(
            currentQuote,
            {
              yPercent: -100,
              opacity: 0,
              duration: STEP_TRANSITION,
              ease: "power2.inOut",
            },
            currentTime,
          );
        }
        if (currentCounter) {
          masterTl.to(
            currentCounter,
            {
              yPercent: -100,
              opacity: 0,
              duration: STEP_TRANSITION,
              ease: "power2.inOut",
            },
            currentTime,
          );
        }

        // Fade in & slide next quote & counter from below at the exact same time
        if (nextQuote) {
          masterTl.fromTo(
            nextQuote,
            { yPercent: 100, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: STEP_TRANSITION,
              ease: "power2.inOut",
            },
            currentTime,
          );
        }
        if (nextCounter) {
          masterTl.fromTo(
            nextCounter,
            { yPercent: 100, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: STEP_TRANSITION,
              ease: "power2.inOut",
            },
            currentTime,
          );
        }

        currentTime += STEP_TRANSITION;
      }

      // Final reading hold on the last testimonial before unpinning
      masterTl.to({}, { duration: STEP_HOLD }, currentTime);

      // Initialize button state immediately
      if (masterTl.scrollTrigger) {
        updateSkipButton(masterTl.scrollTrigger);
      }
    });

    ScrollTrigger.refresh();

    return () => {
      frameLoadedListeners.delete(onFrameLoaded);
      if (idleId !== null && "cancelIdleCallback" in window) {
        (
          window as unknown as { cancelIdleCallback: (id: number) => void }
        ).cancelIdleCallback(idleId);
      }
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      if (safetyTimer) {
        clearTimeout(safetyTimer);
      }
      if (autoplayTween) {
        autoplayTween.kill();
      }
      observer?.disconnect();
      startLenis();
      window.removeEventListener("resize", handleResize);
      mm.revert();
    };
  }, [items]);

  return (
    <section
      ref={containerRef}
      className={`relative w-full h-screen overflow-hidden select-none bg-[#f2ede4] ${className}`}
    >
      {/* 1. Underlying Parchment Paper Background */}
      <div className="absolute inset-0 w-full h-full z-0 select-none pointer-events-none brightness-95">
        <Image
          src="/home/testimonials/bg.webp"
          alt="Testimonials Parchment Texture"
          fill
          priority={false}
          className="object-cover object-center"
        />
      </div>

      {/* 2. Hardware-accelerated Book Animation Canvas (Scrubbed forward and reverse on Scroll) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-cover z-10 pointer-events-none will-change-[opacity]"
      />

      {/* Skip Button for 240-frame sequence (Bi-directional: Skip Animation forward / skip reverse) */}
      <div
        ref={skipButtonRef}
        className="absolute bottom-10 right-6 sm:right-10 lg:right-14 z-[60] opacity-0 pointer-events-none transition-all duration-300 ease-out"
      >
        <button
          type="button"
          onClick={() => handleSkipRef.current()}
          className="group flex items-center gap-2.5 px-4 py-2 sm:px-5 sm:py-2.5 rounded-full bg-[#183C35] hover:bg-[#122e28] text-[#F4EFE6] border border-[#C5A880]/60 shadow-[0_4px_20px_rgba(24,60,53,0.35)] hover:shadow-[0_6px_25px_rgba(24,60,53,0.5)] transition-all duration-300 cursor-pointer active:scale-95"
          aria-label="Skip frame animation"
        >
          <span
            ref={skipTextRef}
            className="font-jost text-xs sm:text-[13px] uppercase tracking-[0.2em] font-medium select-none text-[#F4EFE6]"
          >
            skip
          </span>
          <svg
            ref={skipIconRef}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C5A880] group-hover:translate-y-0.5 transition-all duration-300"
          >
            <path d="M12 5v14M19 12l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* 3. Testimonial Content Layer (Revealed behind / with open book) */}
      <div
        ref={contentWrapperRef}
        className="absolute inset-0 w-full h-full z-20 flex flex-col justify-between items-center opacity-0 will-change-[opacity]"
      >
        {/* Top: Raghava Skyline Logo */}
        <div
          className={`${isUp ? "-translate-y-full" : "translate-y-0"} transition-transform duration-300 w-full pt-8 lg:pt-20 flex justify-center items-center z-20`}
        >
          <img
            src="/logo.svg"
            alt="Raghava Logo"
            className="h-9 sm:h-11 lg:h-12 2xl:h-14 w-auto object-contain opacity-85 select-none pointer-events-none"
          />
        </div>

        {/* Center: Testimonial Quotes & Authors (Switched one by one on scroll with cut & scroll effect) */}
        <div className="my-auto w-full px-6 sm:px-12 lg:px-20 max-w-5xl text-center relative z-20 h-[190px] lg:h-[280px] overflow-hidden flex items-center justify-center">
          {items.map((item, idx) => {
            const formattedName = item.name.startsWith("--")
              ? item.name.replace(/^--\s*/, "– ")
              : item.name;

            return (
              <div
                key={idx}
                ref={(el) => {
                  quoteRefs.current[idx] = el;
                }}
                className="absolute inset-0 w-full h-full flex flex-col items-center justify-center will-change-transform"
              >
                <h2 className="font-ramillas italic font-normal text-2xl sm:text-4xl md:text-4xl lg:text-[2.5rem] 2xl:text-[3rem] text-[#252824] leading-[1.3] lg:leading-[1.25] tracking-[0.01em] drop-shadow-[0_1px_1px_rgba(255,255,255,0.4)]">
                  {item.message}
                </h2>
                <p className="font-jost text-xs sm:text-[13px] 2xl:text-[16px] text-[#A1885D] mt-4 sm:mt-6 lg:mt-8 tracking-wide capitalize">
                  {formattedName}
                </p>
              </div>
            );
          })}
        </div>

        {/* Bottom Bar: Divider Line and Progressive Counter (e.g. 1/4) */}
        <div className="w-full pb-6 sm:pb-8 lg:pb-10 2xl:pb-12 z-20">
          <div className="w-full app-container flex justify-between items-center">
            <div className="bg-secondary h-px w-[95%]" />
            <div className="relative h-6 w-16 overflow-hidden flex justify-end items-center">
              {items.map((_, idx) => (
                <span
                  key={idx}
                  ref={(el) => {
                    counterRefs.current[idx] = el;
                  }}
                  className="font-jost text-xs sm:text-sm text-black tracking-[0.2em] font-normal absolute right-0 will-change-transform"
                >
                  {idx + 1}/{items.length}
                </span>
              ))}
            </div>
          </div>
        </div>
        <ScrollDownIndicator
          text="keep scrolling"
          color="text-primary"
          position="bottom-14 lg:bottom-20 left-0 right-0 z-12"
          iconType="arrow"
        />
      </div>
    </section>
  );
}
