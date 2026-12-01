"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { registerGSAP, gsap } from "@/website/utils/gsap";
import About, { AboutData } from "./About";
import Instinct, { InstinctData } from "./Instinct";

export type { AboutData } from "./About";
export type { InstinctData } from "./Instinct";

export interface AboutInstinctWrapperProps {
  aboutData: AboutData;
  instinctData: InstinctData;
}

export default function AboutInstinctWrapper({
  aboutData,
  instinctData,
}: AboutInstinctWrapperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animalImageRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);
  const instinctRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGSAP();

    const ctx = gsap.context(() => {
      const container = containerRef.current;
      const animalEl = animalImageRef.current;
      const overlayEl = overlayRef.current;
      const aboutEl = aboutRef.current;
      const instinctEl = instinctRef.current;

      if (!container || !animalEl || !overlayEl || !aboutEl || !instinctEl) {
        return;
      }

      // Query sub-elements of the About section for orchestrated entrance
      const topRightEl = container.querySelector<HTMLElement>(
        "[data-about-top-right]",
      );
      const bottomLeftEl = container.querySelector<HTMLElement>(
        "[data-about-bottom-left]",
      );
      const centerEl = container.querySelector<HTMLElement>(
        "[data-about-center]",
      );
      const topLeftEl = container.querySelector<HTMLElement>(
        "[data-about-top-left]",
      );

      // Initial state configuration:
      // Text elements (top-left & center headline) are fully visible from the start
      if (topLeftEl) gsap.set(topLeftEl, { opacity: 1, y: 0 });
      if (centerEl) gsap.set(centerEl, { opacity: 1, y: 0 });

      // Instinct card and overlay are hidden initially
      gsap.set(overlayEl, { opacity: 0 });
      gsap.set(instinctEl, { opacity: 0, y: 40, scale: 0.96 });

      const getInitialDimensions = () => {
        const w = window.innerWidth;
        if (w < 640) {
          const widthVal = w * 0.5;
          return {
            width: `${widthVal}px`,
            height: `${Math.min(widthVal * (992 / 1586), 277)}px`,
          };
        }
        if (w < 1024) {
          const widthVal = w * 0.42;
          return {
            width: `${widthVal}px`,
            height: `${Math.min(widthVal * (992 / 1586), 277)}px`,
          };
        }
        const widthVal = Math.min(w * 0.35, 559);
        return {
          width: `${widthVal}px`,
          height: `${Math.min(widthVal * (992 / 1586), 277)}px`,
        };
      };

      const initialDim = getInitialDimensions();

      // Before the section is pinned:
      // Top-right image rises straight up into place from below without horizontal shift (x: 0)
      if (topRightEl) gsap.set(topRightEl, { y: "115vh", x: 0 });
      if (bottomLeftEl) gsap.set(bottomLeftEl, { y: "115vh" });

      // Bottom-right animal instinct image sits flush at screen bottom-right corner (right: 0, bottom: 0)
      gsap.set(animalEl, {
        y: "115vh",
        width: initialDim.width,
        height: initialDim.height,
        right: 0,
        bottom: 0,
        top: "auto",
        left: "auto",
      });

      // Master Pinned Timeline
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: () => `+=${window.innerWidth < 640 ? 190 : 260}%`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onRefresh: () => {
            const dims = getInitialDimensions();
            gsap.set(animalEl, {
              width: dims.width,
              height: dims.height,
              right: 0,
              bottom: 0,
              top: "auto",
              left: "auto",
            });
          },
        },
      });

      // ================= PHASE 1: As soon as section pins, images rise straight up from bottom =================
      // Top-right image group rises straight up into its designated place, traveling over center text (z-30)
      if (topRightEl) {
        tl.to(
          topRightEl,
          {
            y: 0,
            x: 0,
            duration: 1.0,
            ease: "power2.out",
          },
          0,
        );
      }

      // Bottom-left image group rises straight up into place
      if (bottomLeftEl) {
        tl.to(
          bottomLeftEl,
          {
            y: 0,
            duration: 0.95,
            ease: "power2.out",
          },
          0.04,
        );
      }

      // Bottom-right animal-instinct image rises straight up into bottom-right screen corner
      tl.to(
        animalEl,
        {
          y: 0,
          right: 0,
          duration: 0.95,
          ease: "power2.out",
        },
        0.06,
      );

      // ================= PHASE 2: Settle hold on the fully assembled About section =================
      tl.to({}, { duration: 0.4 }, 1.0);

      // ================= PHASE 3: Transition into Instinct =================
      // 1. About text & secondary images fade out
      const aboutFadeTargets = [
        topLeftEl,
        centerEl,
        topRightEl,
        bottomLeftEl,
      ].filter(Boolean);
      tl.to(
        aboutFadeTargets,
        {
          opacity: 0,
          y: -25,
          duration: 0.5,
          ease: "power2.inOut",
          pointerEvents: "none",
        },
        1.4,
      );

      // 2. Animal Instinct image expands from screen bottom-right corner to fully fill viewport (runs from 1.4 to 2.4)
      tl.to(
        animalEl,
        {
          width: "100%",
          height: "100%",
          maxWidth: "none",
          maxHeight: "none",
          right: 0,
          bottom: 0,
          duration: 1.0,
          ease: "power2.inOut",
        },
        1.4,
      );

      // 3. Subtle black/20 overlay fades in as the image reaches full viewport coverage
      tl.to(
        overlayEl,
        {
          opacity: 1,
          duration: 0.6,
          ease: "power1.inOut",
        },
        1.9,
      );

      // 4. ONLY AFTER the animal image fully fills the viewport (at 2.45+), animate in the center block!
      tl.to(
        instinctEl,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.75,
          ease: "power3.out",
          pointerEvents: "auto",
        },
        2.45,
      );

      // ================= PHASE 4: Final hold so user can read Instinct before unpinning =================
      tl.to({}, { duration: 0.6 });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const desktopImage = instinctData.backgroundImage || "";
  const mobileImage = instinctData.backgroundImageMb || "";
  const imageAlt = instinctData.alt || "Animal Instinct";

  return (
    <section
      ref={containerRef}
      className="relative w-full h-screen h-[100svh] overflow-hidden bg-[#F5F0E7]"
    >
      {/* 1. Outside Animal Instinct Image Layer (flush at screen bottom-right corner, expands full screen) */}
      <div
        ref={animalImageRef}
        className="absolute z-20 overflow-hidden pointer-events-none will-change-[width,height,transform] bottom-0 right-0 w-[50vw] sm:w-[42vw] lg:w-[min(35vw,559px)] h-[31.3vw] sm:h-[26.3vw] lg:h-[min(21.9vw,277px)]"
        style={{
          transform: "translateY(115vh)",
          right: 0,
          bottom: 0,
        }}
      >
        {desktopImage && (
          <Image
            src={desktopImage}
            alt={imageAlt}
            fill
            priority
            sizes="100vw"
            className={`object-cover ${
              mobileImage
                ? "object-top hidden sm:block"
                : "object-[60%_top] sm:object-top"
            }`}
          />
        )}
        {mobileImage && (
          <Image
            src={mobileImage}
            alt={imageAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_center] block sm:hidden"
          />
        )}

        {/* black/20 overlay */}
        <div
          ref={overlayRef}
          className="absolute inset-0 bg-black/20 pointer-events-none transition-opacity opacity-0"
        />
      </div>

      {/* 2. About section content layer */}
      <div ref={aboutRef} className="absolute inset-0 z-20 pointer-events-auto">
        <About data={aboutData} showAnimalImage={false} />
      </div>

      {/* 3. Instinct section container (white box) layer */}
      <div
        ref={instinctRef}
        className="absolute inset-0 z-40 pointer-events-none flex items-center justify-center will-change-[opacity,transform] opacity-0"
      >
        <Instinct data={instinctData} />
      </div>
    </section>
  );
}
