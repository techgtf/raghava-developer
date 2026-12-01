"use client";

import React, { useEffect, useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { gsap, registerGSAP } from "@/website/utils/gsap";
import { SpotlightData } from "@/website/types/MediaCenter";

interface SpotlightProps {
  data: SpotlightData;
  className?: string;
}


const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Every ScrollTrigger in this file uses this, so scrolling back up reverses
// the entrance and scrolling down again replays it.
const TOGGLE = "play none none reverse";

const CLIP_VISIBLE = "inset(0% 0% 0% 0%)";
// Reveals bottom → top, so things "stand up" out of the section floor
const CLIP_RISE_HIDDEN = "inset(100% 0% 0% 0%)";
// Script wipe with generous room so swashes/descenders are never clipped
const WIPE_FROM = "inset(-30% 100% -50% -10%)";
const WIPE_TO = "inset(-30% -30% -50% -10%)";
// Dividers draw out from the centre. clip-path (not scaleX) keeps the 1px line
// snapped to the pixel grid.
const LINE_FROM = "inset(0% 50% 0% 50%)";

// Each word rises out of its own mask.
function SplitWords({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <React.Fragment key={i}>
          <span className="inline-block overflow-hidden align-bottom">
            <span className="desc-word inline-block will-change-transform">
              {word}
            </span>
          </span>
          {i < words.length - 1 && " "}
        </React.Fragment>
      ))}
    </>
  );
}

export default function Spotlight({
  data,
  className = "",
}: SpotlightProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const elephantRef = useRef<HTMLDivElement>(null);
  const descriptionRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const dividersRef = useRef<(HTMLDivElement | null)[]>([]);

  const { tag, heading, description, elephantImage, brandAssets = [] } = data;

  // Layout effect: initial hidden states are applied before paint, so the
  // content never flashes visible and then disappears.
  useIsomorphicLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    registerGSAP();

    const mm = gsap.matchMedia();

    /* ---- Entrance (skipped entirely for reduced motion: content just shows) ---- */
    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const heading = headingRef.current;
        const elephant = elephantRef.current;
        const desc = descriptionRef.current;
        const right = rightRef.current;

        /* LEFT PANEL: the memorable moment.
           Heading lines rise, the script wipes in, the elephant stands up out
           of the floor, then the copy reads in word by word. */
        const left = gsap.timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: {
            trigger: section,
            start: "top 72%",
            toggleActions: TOGGLE,
          },
        });

        left.fromTo(
          tagRef.current,
          { autoAlpha: 0, y: -12 },
          { autoAlpha: 1, y: 0, duration: 0.8 },
          0,
        );

        if (heading) {
          left
            .fromTo(
              heading.querySelectorAll(".heading-line"),
              { yPercent: 115 },
              {
                yPercent: 0,
                duration: 1.2,
                ease: "power4.out",
                stagger: 0.14,
              },
              0.15,
            )
            .fromTo(
              heading.querySelector(".heading-script"),
              { clipPath: WIPE_FROM, x: -24 },
              {
                clipPath: WIPE_TO,
                x: 0,
                duration: 1.5,
                ease: "power2.inOut",
              },
              0.65,
            );
        }

        if (elephant) {
          left
            .fromTo(
              elephant,
              { clipPath: CLIP_RISE_HIDDEN, y: 50 },
              {
                clipPath: CLIP_VISIBLE,
                y: 0,
                duration: 1.4,
                ease: "power3.out",
              },
              0.5,
            )
            .fromTo(
              elephant.querySelector("img"),
              { scale: 1.12, transformOrigin: "50% 100%" },
              { scale: 1, duration: 2, ease: "power3.out" },
              0.5,
            );
        }

        if (desc) {
          left.fromTo(
            desc.querySelectorAll(".desc-word"),
            { yPercent: 115 },
            { yPercent: 0, duration: 0.9, stagger: 0.02 },
            1.0,
          );
        }

        /* RIGHT PANEL: its own trigger (on stacked mobile layouts it sits
           far below the left panel). Card → divider → card → divider … */
        const cards = cardsRef.current.filter(
          (c): c is HTMLDivElement => c !== null,
        );
        if (right && cards.length > 0) {
          const tl = gsap.timeline({
            defaults: { ease: "power3.out" },
            scrollTrigger: {
              trigger: right,
              start: "top 75%",
              toggleActions: TOGGLE,
            },
          });

          cards.forEach((card, i) => {
            const t = i * 0.55;
            const formats = card.querySelector(".asset-formats");

            tl.fromTo(
              card.querySelector(".asset-logo"),
              { autoAlpha: 0, y: 26, scale: 0.94 },
              { autoAlpha: 1, y: 0, scale: 1, duration: 1 },
              t,
            );

            if (formats) {
              tl.fromTo(
                Array.from(formats.children),
                { autoAlpha: 0, y: 12 },
                { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.07 },
                t + 0.25,
              );
            }

            const divider = dividersRef.current[i];
            if (divider) {
              tl.fromTo(
                divider,
                { clipPath: LINE_FROM },
                { clipPath: CLIP_VISIBLE, duration: 1, ease: "expo.inOut" },
                t + 0.4,
              );
            }
          });
        }
      },
      section,
    );

    /* ---- Pointer-only polish: only on devices with a real hover pointer ---- */
    mm.add(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        const cleanups: Array<() => void> = [];

        // Elephant drifts a few px against the cursor
        const elephant = elephantRef.current;
        if (elephant) {
          const xTo = gsap.quickTo(elephant, "x", {
            duration: 1.1,
            ease: "power3.out",
          });
          const onMove = (e: PointerEvent) => {
            const rect = section.getBoundingClientRect();
            const nx = (e.clientX - rect.left) / rect.width - 0.5; // -0.5…0.5
            xTo(nx * -14);
          };
          const onLeave = () => xTo(0);
          section.addEventListener("pointermove", onMove);
          section.addEventListener("pointerleave", onLeave);
          cleanups.push(() => {
            section.removeEventListener("pointermove", onMove);
            section.removeEventListener("pointerleave", onLeave);
          });
        }

        // Logos lift slightly when their card is hovered. Animates the <img>
        // so it never fights the entrance tween on .asset-logo.
        cardsRef.current.forEach((card) => {
          const img = card?.querySelector("img");
          if (!card || !img) return;
          const enter = () =>
            gsap.to(img, {
              scale: 1.05,
              y: -4,
              duration: 0.6,
              ease: "power3.out",
              overwrite: "auto",
            });
          const leave = () =>
            gsap.to(img, {
              scale: 1,
              y: 0,
              duration: 0.7,
              ease: "power3.out",
              overwrite: "auto",
            });
          card.addEventListener("mouseenter", enter);
          card.addEventListener("mouseleave", leave);
          cleanups.push(() => {
            card.removeEventListener("mouseenter", enter);
            card.removeEventListener("mouseleave", leave);
          });
        });

        return () => cleanups.forEach((fn) => fn());
      },
      section,
    );

    return () => mm.revert();
  }, [data]);

  return (
    <section
      ref={sectionRef}
      className={`relative w-full flex flex-col lg:flex-row overflow-hidden ${className}`}
    >
      {/* ================= LEFT SECTION (62.5% on desktop, #183C35) ================= */}
      <div className="relative w-full lg:w-[62.5%] xl:w-[63%] min-h-[580px] sm:min-h-[640px] lg:min-h-[700px] xl:min-h-[760px] bg-[#183C35] flex flex-col justify-between pt-8 sm:pt-12 lg:pt-16 xl:pt-20 px-6 sm:px-10 lg:px-14 xl:px-18 pb-0">
        {/* Top Eyebrow */}
        <div ref={tagRef} className="w-full">
          <span className="font-ramillas text-[11px] sm:text-xs lg:text-base text-white uppercase select-none">
            {tag}
          </span>
        </div>

        {/* Center / Heading Lockup */}
        <div
          ref={headingRef}
          className="relative w-full max-w-xl mx-auto lg:mx-0 my-auto pt-6 sm:pt-8 lg:pt-10 pl-2 sm:pl-8 md:pl-14 lg:pl-[20%]"
        >
          {/* Line 1: IN THE (the wrapper is the mask the line rises out of) */}
          <div className="overflow-hidden py-[0.1em] -my-[0.1em]">
            <h2 className="heading-line font-ramillas text-3xl sm:text-4xl md:text-[44px] text-white uppercase font-normal">
              {heading?.line1 || "IN THE"}
            </h2>
          </div>

          {/* Line 2: SPOTLIGHT (indented to the right) */}
          <div className="flex pl-14 sm:pl-20 md:pl-28 lg:pl-32 xl:pl-36 mt-1 sm:mt-2 ml-[-2rem]">
            <span className="block overflow-hidden py-[0.1em] -my-[0.1em]">
              <h2 className="heading-line font-ramillas text-3xl sm:text-4xl md:text-[44px] text-white uppercase font-normal">
                {heading?.line2 || "SPOTLIGHT"}
              </h2>
            </span>
          </div>

          {/* Line 3: Stories (Cursive script in gold) */}
          <div className="-ml-2 sm:-ml-4 select-none pointer-events-none">
            <span className="heading-script font-altesse text-6xl sm:text-7xl md:text-8xl lg:text-[100px] xl:text-[136px] text-secondary font-normal block">
              {heading?.cursive || "Stories"}
            </span>
          </div>
        </div>

        {/* Bottom Section: Mascot Elephant + Description Paragraph */}
        <div className="relative w-full flex flex-row items-center justify-between mt-auto pt-4 sm:pt-6">
          {/* Mascot Elephant anchored to bottom */}
          <div
            ref={elephantRef}
            className="relative shrink-0 w-[150px] md:w-[230px] lg:w-[340px] xl:w-[400px] z-10 -ml-10 sm:ml-0"
          >
            <Image
              src={elephantImage?.src ?? ""}
              alt={elephantImage?.alt ?? ""}
              width={580}
              height={870}
              quality={100}
              priority
              className="w-full h-auto block select-none pointer-events-none object-contain object-bottom"
            />
          </div>

          {/* Description Text (aligned beside elephant's gesture) */}
          <div
            ref={descriptionRef}
            className="pb-6 sm:pb-12 md:pb-16 lg:pb-20 xl:pb-24 pl-3 sm:pl-6 md:pl-8 pr-2 sm:pr-4 max-w-[240px] sm:max-w-[320px] md:max-w-[360px] lg:max-w-[380px]"
          >
            <p className="font-jost text-xs sm:text-[13px] leading-5.5 text-white">
              <SplitWords text={description ?? ""} />
            </p>
          </div>
        </div>
      </div>

      {/* ================= RIGHT SECTION (37.5% on desktop, #12322C) ================= */}
      <div
        ref={rightRef}
        className="relative w-full lg:w-[37.5%] xl:w-[37%] bg-[#12322C] flex flex-col md:flex-row lg:flex-col justify-between md:items-stretch lg:items-stretch py-8 sm:py-12 md:py-10 lg:py-8 min-h-[480px] md:min-h-0 lg:min-h-[700px] xl:min-h-[760px]"
      >
        {brandAssets.map((asset, index) => {
          const isLast = index === brandAssets.length - 1;
          return (
            <React.Fragment key={asset.id || index}>
              {/* Asset Card */}
              <div
                ref={(el) => {
                  cardsRef.current[index] = el;
                }}
                className="group relative flex-1 flex flex-col items-center justify-center py-6 sm:py-8 md:py-4 lg:py-6 px-6 md:px-4 lg:px-6 text-center"
              >
                {/* Logo Image */}
                <div className="asset-logo relative flex items-center justify-center h-16 sm:h-20 lg:h-24 w-full">
                  <Image
                    src={asset.logoSrc}
                    alt={asset.alt || asset.name || "Raghava Brand Asset"}
                    width={198}
                    height={113}
                    className="w-36 sm:w-44 md:w-36 lg:w-48 xl:w-52 h-auto max-h-16 sm:max-h-20 lg:max-h-24 object-contain"
                  />
                </div>

                {/* Formats: JPEG | PNG | SVG */}
                <div className="asset-formats flex items-center justify-center gap-3 mt-5 sm:mt-6 select-none">
                  {asset.formats?.map((format, fIdx) => {
                    const label =
                      typeof format === "string" ? format : format.label;
                    const url =
                      typeof format === "string" ? asset.logoSrc : format.url;
                    return (
                      <React.Fragment key={label}>
                        {fIdx > 0 && (
                          <span className="text-white text-xs sm:text-sm md:text-xs lg:text-sm font-medium select-none">
                            |
                          </span>
                        )}
                        <a
                          href={url}
                          download
                          title={`Download ${asset.name || "logo"} (${label})`}
                          className="font-jost text-xs sm:text-sm md:text-xs lg:text-sm tracking-[2px] font-medium text-white hover:text-secondary hover:underline underline-offset-4 uppercase transition-colors"
                        >
                          {label}
                        </a>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>

              {/* Divider between items (horizontal on mobile/desktop, vertical on tablet) */}
              {!isLast && (
                <div
                  ref={(el) => {
                    dividersRef.current[index] = el;
                  }}
                  className="w-[82%] max-w-[340px] h-[0.5px] md:w-[0.5px] md:max-w-none md:h-28 md:self-center lg:w-[82%] lg:max-w-[340px] lg:h-[0.5px] bg-white mx-auto md:mx-0 lg:mx-auto"
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </section>
  );
}
