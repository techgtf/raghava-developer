"use client";

import React, { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, registerGSAP } from "@/website/utils/gsap";
import HomeProjectsContainer, {
  HomeProjectsItem,
} from "./HomeProjectsContainer";
import useZoomOut from "@/website/hooks/useZoomOut";
import { stopLenis, startLenis } from "@/website/components/SmoothScroll";
import ScrollDownIndicator from "@/website/components/common/ScrollDownIndicator";

export interface HomePreAnimaionItem {
  files?: {
    desktop?: string;
    mobile?: string;
  };
  poster?: string;
  alt?: string;
  watermark?: string;
}

export interface HomeProjectsProps {
  className?: string;
  data?: HomePreAnimaionItem;
  projects?: HomeProjectsItem[];
  children?: React.ReactNode;
}

export type HomePreAnimaionProps = HomeProjectsProps;

const TOTAL_FRAMES = 136;
const getFrameSrc = (index: number) =>
  `/home/projects/frames/${index + 1}.webp`;

// Target playback speed: 28fps yields ~6.8s for 193 frames (smooth, fluid, cinematic)
const TARGET_FPS = 30;
const INTRO_DURATION = Math.max(
  2.1,
  Number((TOTAL_FRAMES / TARGET_FPS).toFixed(1)),
);

export default function HomeProjects({
  projects = [],
  children,
  className = "",
}: HomeProjectsProps) {
  const { containerRef, imageRef: framesWrapperRef } = useZoomOut<
    HTMLDivElement,
    HTMLDivElement
  >({
    initialScale: 1.4,
    finalScale: 1,
    start: "top bottom",
    end: "center center",
    scrub: true,
  });

  const projectsWrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const imagesRef = useRef<(HTMLImageElement | null)[]>(
    new Array(TOTAL_FRAMES).fill(null),
  );
  const currentFrameRef = useRef<number>(0);
  const lastDrawnRef = useRef<number>(-1);
  const isUnmountedRef = useRef<boolean>(false);
  const hasPlayedIntroRef = useRef<boolean>(false);
  const isPlayingIntroRef = useRef<boolean>(false);
  const [showSkip, setShowSkip] = useState<boolean>(false);
  const skipIntroRef = useRef<(() => void) | null>(null);

  // Draw current frame to canvas using object-fit: cover logic
  const renderFrame = (index: number) => {
    currentFrameRef.current = index;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Retrieve requested frame or closest available loaded frame
    let img = imagesRef.current[index];
    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let i = index - 1; i >= 0; i--) {
        if (
          imagesRef.current[i]?.complete &&
          imagesRef.current[i]!.naturalWidth > 0
        ) {
          img = imagesRef.current[i];
          break;
        }
      }
    }
    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let i = index + 1; i < TOTAL_FRAMES; i++) {
        if (
          imagesRef.current[i]?.complete &&
          imagesRef.current[i]!.naturalWidth > 0
        ) {
          img = imagesRef.current[i];
          break;
        }
      }
    }

    if (!img || !img.complete || img.naturalWidth === 0) return;

    const cWidth = canvas.width;
    const cHeight = canvas.height;
    const imgWidth = img.naturalWidth;
    const imgHeight = img.naturalHeight;

    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = cWidth / cHeight;
    let drawWidth = cWidth;
    let drawHeight = cHeight;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > imgRatio) {
      drawHeight = cWidth / imgRatio;
      offsetY = (cHeight - drawHeight) / 2;
    } else {
      drawWidth = cHeight * imgRatio;
      offsetX = (cWidth - drawWidth) / 2;
    }

    ctx.clearRect(0, 0, cWidth, cHeight);
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  };

  useEffect(() => {
    isUnmountedRef.current = false;
    registerGSAP();

    const cardsTl = gsap.timeline({ paused: true });

    // 1. Initial sizing of canvas
    const updateCanvasSize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      renderFrame(currentFrameRef.current);
    };

    updateCanvasSize();
    window.addEventListener("resize", updateCanvasSize);

    // 2. Preload first frame immediately
    const firstImg = new Image();
    firstImg.src = getFrameSrc(0);
    const onFirstLoad = () => {
      if (isUnmountedRef.current) return;
      imagesRef.current[0] = firstImg;
      updateCanvasSize();
      lastDrawnRef.current = -1;
      renderFrame(0);
    };
    if (firstImg.complete) {
      onFirstLoad();
    } else {
      firstImg.onload = onFirstLoad;
    }

    // 3. Web Vitals Safe Background Preloading (starts 1200px before section)
    let hasStartedPreloading = false;
    const startPreloadingRemaining = () => {
      if (hasStartedPreloading || isUnmountedRef.current) return;
      hasStartedPreloading = true;

      const queue: number[] = [];
      for (let i = 1; i < TOTAL_FRAMES; i++) {
        queue.push(i);
      }

      const concurrency = 8;
      let active = 0;

      const loadNext = () => {
        if (isUnmountedRef.current || queue.length === 0) return;
        while (active < concurrency && queue.length > 0) {
          const frameIdx = queue.shift()!;
          active++;
          const img = new Image();
          img.src = getFrameSrc(frameIdx);
          img.onload = () => {
            if (!isUnmountedRef.current) {
              imagesRef.current[frameIdx] = img;
              if (currentFrameRef.current === frameIdx) {
                renderFrame(frameIdx);
              }
            }
            active--;
            loadNext();
          };
          img.onerror = () => {
            active--;
            loadNext();
          };
        }
      };

      loadNext();
    };

    let observer: IntersectionObserver | null = null;
    if (containerRef.current && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            startPreloadingRemaining();
            observer?.disconnect();
          }
        },
        { rootMargin: "1200px 0px" },
      );
      observer.observe(containerRef.current);
    } else {
      startPreloadingRemaining();
    }

    if (!containerRef.current || !framesWrapperRef.current) return;

    const ctx = gsap.context(() => {
      const frameObj = { frame: 0 };
      let introTween: gsap.core.Tween | null = null;

      // Card Stack elements
      const cardEls = gsap.utils.toArray<HTMLElement>(
        ".home-project-card",
        containerRef.current,
      );

      // Set initial card states (Card 0 at 0, Card 1+ at 100% below, Overlay card elements hidden)
      const resetCards = () => {
        cardEls.forEach((card, idx) => {
          const isOverlay = card.classList.contains(
            "home-project-overlay-card",
          );
          if (isOverlay) {
            gsap.set(card, {
              yPercent: 0,
              scale: 1,
              opacity: 1,
            });
            const backdrop = card.querySelector(
              ".home-project-overlay-backdrop",
            );
            const titleTop = card.querySelector(".home-project-overlay-top");
            const titleBottom = card.querySelector(
              ".home-project-overlay-bottom",
            );
            const cta = card.querySelector(".home-project-overlay-cta");

            if (backdrop) gsap.set(backdrop, { opacity: 0 });
            if (titleTop) gsap.set(titleTop, { opacity: 0, y: -50 });
            if (titleBottom) gsap.set(titleBottom, { opacity: 0, y: 50 });
            if (cta) {
              gsap.set(cta, { opacity: 0, y: 30 });
              (cta as HTMLElement).style.pointerEvents = "none";
            }
          } else {
            gsap.set(card, {
              yPercent: idx === 0 ? 0 : 100,
              scale: 1,
              opacity: 1,
              clearProps: idx === 0 ? "scale,opacity" : "",
            });
          }
        });
      };

      resetCards();

      // Reset to initial state (when scrolling all the way back up to previous section)
      const resetToInitial = () => {
        hasPlayedIntroRef.current = false;
        isPlayingIntroRef.current = false;
        setShowSkip(false);
        if (introTween) introTween.kill();
        frameObj.frame = 0;
        lastDrawnRef.current = -1;
        renderFrame(0);

        if (framesWrapperRef.current) {
          gsap.set(framesWrapperRef.current, {
            opacity: 1,
            pointerEvents: "none",
          });
        }
        if (projectsWrapperRef.current) {
          gsap.set(projectsWrapperRef.current, {
            opacity: 0,
            pointerEvents: "none",
          });
        }

        resetCards();
        cardsTl.progress(0).pause();
      };

      // Skip intro immediately or smoothly on skip button click
      const skipIntro = (immediate = false) => {
        if (hasPlayedIntroRef.current && !isPlayingIntroRef.current) return;
        hasPlayedIntroRef.current = true;
        isPlayingIntroRef.current = false;
        setShowSkip(false);
        if (introTween) introTween.kill();

        if (immediate) {
          if (framesWrapperRef.current) {
            gsap.set(framesWrapperRef.current, {
              opacity: 0,
              pointerEvents: "none",
            });
          }
          if (projectsWrapperRef.current) {
            gsap.set(projectsWrapperRef.current, {
              opacity: 1,
              pointerEvents: "auto",
            });
          }
          startLenis();
        } else {
          // Smooth crossfade on button click
          gsap.to(framesWrapperRef.current, {
            opacity: 0,
            duration: 0.45,
            ease: "power2.inOut",
            onComplete: () => {
              if (framesWrapperRef.current) {
                framesWrapperRef.current.style.pointerEvents = "none";
              }
            },
          });

          gsap.to(projectsWrapperRef.current, {
            opacity: 1,
            duration: 0.45,
            ease: "power2.inOut",
            onComplete: () => {
              if (projectsWrapperRef.current) {
                projectsWrapperRef.current.style.pointerEvents = "auto";
              }
              startLenis();
            },
          });
        }
      };

      skipIntroRef.current = () => skipIntro(false);

      // Autoplay the frames smoothly from 0 to 50 when pinned
      const playAutoplayFrames = () => {
        if (hasPlayedIntroRef.current || isPlayingIntroRef.current) return;
        hasPlayedIntroRef.current = true;
        isPlayingIntroRef.current = true;
        setShowSkip(true);

        // Temporarily pause scroll so frames play seamlessly without skipping
        stopLenis();

        // Safety fallback timer to unlock scroll even if something interrupts
        const safetyTimer = setTimeout(
          () => {
            if (isPlayingIntroRef.current) {
              isPlayingIntroRef.current = false;
              setShowSkip(false);
              startLenis();
            }
          },
          (INTRO_DURATION + 1.2) * 1000,
        );

        frameObj.frame = 0;
        introTween = gsap.to(frameObj, {
          frame: TOTAL_FRAMES - 1,
          duration: INTRO_DURATION,
          ease: "none",
          onUpdate: () => {
            const targetIdx = Math.min(
              TOTAL_FRAMES - 1,
              Math.max(0, Math.round(frameObj.frame)),
            );
            if (targetIdx !== lastDrawnRef.current) {
              lastDrawnRef.current = targetIdx;
              renderFrame(targetIdx);
            }
          },
          onComplete: () => {
            clearTimeout(safetyTimer);
            setShowSkip(false);

            // Smooth crossfade: frames fade out, projects fade in
            gsap.to(framesWrapperRef.current, {
              opacity: 0,
              duration: 0.5,
              ease: "power2.inOut",
            });

            gsap.to(projectsWrapperRef.current, {
              opacity: 1,
              duration: 0.5,
              ease: "power2.inOut",
              onComplete: () => {
                if (projectsWrapperRef.current) {
                  projectsWrapperRef.current.style.pointerEvents = "auto";
                }
                isPlayingIntroRef.current = false;
                startLenis();
              },
            });
          },
        });
      };

      // Set initial visual state immediately on mount
      resetToInitial();

      // Card Stacking Timeline (Scrubbed by scroll after intro)

      for (let i = 1; i < cardEls.length; i++) {
        const prevCard = cardEls[i - 1];
        const nextCard = cardEls[i];
        const isOverlay = nextCard.classList.contains(
          "home-project-overlay-card",
        );

        if (isOverlay) {
          const backdrop = nextCard.querySelector(
            ".home-project-overlay-backdrop",
          );
          const titleTop = nextCard.querySelector(".home-project-overlay-top");
          const titleBottom = nextCard.querySelector(
            ".home-project-overlay-bottom",
          );
          const cta = nextCard.querySelector(".home-project-overlay-cta");

          // Hold time on current card before overlay sequence
          cardsTl.to({}, { duration: 0.35 });

          // 1. First show the backdrop (dark gradient + backdrop blur)
          if (backdrop) {
            cardsTl.fromTo(
              backdrop,
              { opacity: 0 },
              {
                opacity: 1,
                duration: 0.9,
                ease: "power2.out",
              },
            );
          }

          // 2. Then content: titleTop from top, titleBottom from bottom
          if (titleTop) {
            cardsTl.fromTo(
              titleTop,
              { y: -50, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.9,
                ease: "power2.out",
              },
              ">",
            );
          }

          if (titleBottom) {
            cardsTl.fromTo(
              titleBottom,
              { y: 50, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.9,
                ease: "power2.out",
              },
              "<",
            );
          }

          if (cta) {
            cardsTl.fromTo(
              cta,
              { y: 30, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.7,
                ease: "power2.out",
                onStart: () => {
                  (cta as HTMLElement).style.pointerEvents = "auto";
                },
                onReverseComplete: () => {
                  (cta as HTMLElement).style.pointerEvents = "none";
                },
              },
              "<+=0.2",
            );
          }
        } else {
          // Hold time on current card
          cardsTl.to({}, { duration: 0.35 });

          // Next card comes over the previous card
          cardsTl.to(nextCard, {
            yPercent: 0,
            duration: 1.2,
            ease: "power2.inOut",
          });

          // Previous card dims for realistic card deck depth
          cardsTl.to(
            prevCard,
            {
              opacity: 0.65,
              duration: 1.2,
              ease: "power2.inOut",
            },
            "<",
          );
        }
      }

      // Small pause at the end of the final card so user can interact
      cardsTl.to({}, { duration: 0.6 });

      const totalCardCount = Math.max(cardEls.length, projects.length);
      const scrollDistance = Math.max(250, (totalCardCount + 1) * 100);

      // Pinned ScrollTrigger for the section
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: `+=${scrollDistance}%`,
        pin: true,
        onEnter: () => {
          if (!hasPlayedIntroRef.current) {
            playAutoplayFrames();
          }
        },
        onUpdate: (self) => {
          if (!hasStartedPreloading) {
            startPreloadingRemaining();
          }

          // If user is already past the intro, scrub the cards
          if (hasPlayedIntroRef.current && !isPlayingIntroRef.current) {
            gsap.to(cardsTl, {
              progress: self.progress,
              duration: 0.08,
              ease: "power1.out",
              overwrite: "auto",
            });
          }
        },
        onLeave: () => {
          hasPlayedIntroRef.current = true;
          isPlayingIntroRef.current = false;
          cardsTl.progress(1);
          skipIntro(true);
        },
        onEnterBack: () => {
          // Returning back into section from below: skip intro directly to cards
          skipIntro(true);
        },
        onLeaveBack: () => {
          // Scrolled all the way back up to previous section:
          // Reset cleanly so scrolling down again autoplays smoothly
          startLenis();
          resetToInitial();
        },
      });
    }, containerRef);

    ScrollTrigger.refresh();

    return () => {
      isUnmountedRef.current = true;
      skipIntroRef.current = null;
      startLenis();
      window.removeEventListener("resize", updateCanvasSize);
      observer?.disconnect();
      ctx.revert();
    };
  }, [projects]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-screen overflow-hidden bg-[#F5F0E7] ${className}`}
    >
      {/* Behind Layer: Actual Projects (HomeProjectsContainer) */}
      <div
        ref={projectsWrapperRef}
        className="absolute inset-0 z-0 w-full h-full pointer-events-none opacity-0 will-change-[transform,opacity]"
      >
        {children ? children : <HomeProjectsContainer data={projects} />}
      </div>

      {/* Foreground Layer: Main Animation Frames (Canvas Sequence) */}
      <div
        ref={framesWrapperRef}
        className="absolute inset-0 z-10 w-full h-full pointer-events-none will-change-[opacity]"
      >
        <canvas ref={canvasRef} className="w-full h-full object-cover block" />
      </div>

      {/* Skip Button for Autoplay Frames */}
      <div
        className={`absolute bottom-8 right-6 sm:bottom-10 sm:right-10 z-30 transition-all duration-400 ease-out ${
          showSkip
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-3 pointer-events-none"
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setShowSkip(false);
            skipIntroRef.current?.();
          }}
          className="group flex items-center gap-2.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-black/45 hover:bg-black/70 backdrop-blur-md border border-white/25 hover:border-white/50 text-white font-jost text-xs uppercase tracking-widest transition-all duration-300 shadow-xl cursor-pointer hover:scale-105 active:scale-95"
          aria-label="Skip animation"
        >
          <span>Skip</span>
          <svg
            className="w-3.5 h-3.5 text-white/70 group-hover:text-white transition-transform duration-300 group-hover:translate-x-0.5"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
          >
            <path
              d="M3 4l5 4-5 4M8 4l5 4-5 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
