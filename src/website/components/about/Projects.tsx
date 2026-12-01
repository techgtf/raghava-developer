"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Watermark from "@/website/components/common/Watermark";
import {
  registerGSAP,
  gsap,
  ScrollTrigger,
  SplitText,
} from "@/website/utils/gsap";

export interface ProjectItem {
  id: string | number;
  title?: string;
  quote: string;
  image: {
    src: string;
    alt: string;
  };
}

export interface ProjectsHeading {
  line1: string;
  cursive: string;
  line2: string;
}

export interface ProjectsData {
  heading: ProjectsHeading;
  projects: ProjectItem[];
}

export interface ProjectsProps {
  data: ProjectsData;
}

// Stacked backdrop-blur layers approximate Figma's progressive blur (0 -> 16px).
const BLUR_STEPS = [1, 2, 4, 8, 16];

export default function Projects({ data }: ProjectsProps) {
  const { heading, projects } = data;
  const sectionRef = useRef<HTMLElement>(null);
  const titleWrapperRef = useRef<HTMLDivElement>(null);
  const thumbPlaceholderRef = useRef<HTMLDivElement>(null);
  const projectCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
  const blurOverlayRefs = useRef<(HTMLDivElement | null)[]>([]);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const quoteRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const captionRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    registerGSAP();

    const section = sectionRef.current;
    const titleWrapper = titleWrapperRef.current;
    const thumbPlaceholder = thumbPlaceholderRef.current;

    if (!section || !titleWrapper || !thumbPlaceholder || !projects?.length) {
      return;
    }

    const numProjects = projects.length;
    const lastIdx = numProjects - 1;

    const ctx = gsap.context(() => {
      const getBounds = () => {
        const sRect = section.getBoundingClientRect();
        const pRect = thumbPlaceholder.getBoundingClientRect();
        return {
          top: pRect.top - sRect.top,
          left: pRect.left - sRect.left,
          width: pRect.width,
          height: pRect.height,
        };
      };

      const initialBounds = getBounds();

      // Animate each blur layer's opacity (NOT the wrapper). Fading the wrapper
      // would make it a backdrop root and backdrop-filter would stop working.
      const blurLayers: (HTMLElement[] | null)[] = blurOverlayRefs.current.map(
        (el) => (el ? (Array.from(el.children) as HTMLElement[]) : null),
      );

      // Set initial states for all project image cards
      projectCardRefs.current.forEach((card, idx) => {
        if (!card) return;
        if (idx === 0) {
          gsap.set(card, {
            top: initialBounds.top,
            left: initialBounds.left,
            width: initialBounds.width,
            height: initialBounds.height,
            borderRadius: 2,
            clipPath: "none",
            autoAlpha: 1,
            zIndex: 25,
          });
        } else {
          gsap.set(card, {
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            borderRadius: 0,
            clipPath: "inset(100% 0% 0% 0%)",
            autoAlpha: 1,
            zIndex: 25 + idx,
          });
        }
      });

      // Initialize blur layers
      blurLayers.forEach((layers) => {
        if (layers) gsap.set(layers, { autoAlpha: 0 });
      });

      // Split quotes into lines. `mask: "lines"` wraps each line in an
      // overflow-hidden container so lines slide up from behind a clean edge.
      // This runs after fonts are ready so line breaks use the real metrics.
      const splits: SplitText[] = [];
      quoteRefs.current.forEach((quoteEl, idx) => {
        if (!quoteEl) return;
        const split = SplitText.create(quoteEl, {
          type: "lines",
          mask: "lines",
        });
        splits.push(split);
        gsap.set(split.lines, { yPercent: 110 });

        if (captionRefs.current[idx]) {
          gsap.set(captionRefs.current[idx], { y: 16, autoAlpha: 0 });
        }

        if (contentRefs.current[idx]) {
          gsap.set(contentRefs.current[idx], { autoAlpha: 0 });
        }
      });

      // Master scroll distance scaled by project count
      const scrollDistance = Math.max(
        window.innerHeight * (numProjects * 1.8 + 1.2),
        2200,
      );

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: `+=${scrollDistance}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      // Text-out helper: lines slide up and out, caption fades up.
      const addTextOut = (i: number) => {
        if (splits[i]) {
          tl.to(
            splits[i].lines,
            {
              yPercent: -110,
              duration: 0.4,
              stagger: 0.06,
              ease: "power2.in",
            },
            "<",
          );
        }
        if (captionRefs.current[i]) {
          tl.to(
            captionRefs.current[i],
            {
              y: -8,
              autoAlpha: 0,
              duration: 0.4,
              ease: "power2.in",
            },
            "<",
          );
        }
      };

      // Phase 1: Zoom in project 0 & fade out title
      tl.to(
        titleWrapper,
        {
          autoAlpha: 0,
          duration: 1.1,
          ease: "power2.inOut",
        },
        0,
      );

      tl.to(
        projectCardRefs.current[0],
        {
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          borderRadius: 0,
          duration: 1.2,
          ease: "power2.inOut",
        },
        0,
      );

      // Phase 2: Project 0 progressive blur and content reveal
      if (blurLayers[0]) {
        tl.to(
          blurLayers[0],
          {
            autoAlpha: 1,
            duration: 0.8,
            ease: "power2.out",
          },
          0.85,
        );
      }

      if (contentRefs.current[0]) {
        tl.to(
          contentRefs.current[0],
          {
            autoAlpha: 1,
            duration: 0.3,
          },
          0.9,
        );
      }

      if (splits[0]) {
        tl.to(
          splits[0].lines,
          {
            yPercent: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: "power2.out",
          },
          0.95,
        );
      }

      if (captionRefs.current[0]) {
        tl.to(
          captionRefs.current[0],
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.6,
            ease: "power2.out",
          },
          1.15,
        );
      }

      // Hold project 0
      tl.to({}, { duration: 0.7 });

      // If multiple projects exist, reveal each subsequent one via clip path
      if (numProjects > 1) {
        // Exit project 0 text & blur
        if (blurLayers[0]) {
          tl.to(
            blurLayers[0],
            {
              autoAlpha: 0,
              duration: 0.4,
              ease: "power2.in",
            },
            ">",
          );
        }

        addTextOut(0);

        if (contentRefs.current[0]) {
          tl.to(
            contentRefs.current[0],
            {
              autoAlpha: 0,
              duration: 0.2,
            },
            ">",
          );
        }

        for (let i = 1; i < numProjects; i++) {
          const card = projectCardRefs.current[i];
          const innerWrapper = imageWrapperRefs.current[i];

          // Project i enters from below using clip path
          tl.to(card, {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.2,
            ease: "power2.inOut",
          });

          if (innerWrapper) {
            tl.fromTo(
              innerWrapper,
              { scale: 1.05, yPercent: 4 },
              { scale: 1, yPercent: 0, duration: 1.2, ease: "power2.inOut" },
              "<",
            );
          }

          // Progressive blur fades in with text
          if (blurLayers[i]) {
            tl.to(
              blurLayers[i],
              {
                autoAlpha: 1,
                duration: 0.8,
                ease: "power2.out",
              },
              ">-0.4",
            );
          }

          if (contentRefs.current[i]) {
            tl.to(
              contentRefs.current[i],
              {
                autoAlpha: 1,
                duration: 0.3,
              },
              ">-0.3",
            );
          }

          // Project i text in
          if (splits[i]) {
            tl.to(
              splits[i].lines,
              {
                yPercent: 0,
                duration: 0.8,
                stagger: 0.12,
                ease: "power2.out",
              },
              "<",
            );
          }

          if (captionRefs.current[i]) {
            tl.to(
              captionRefs.current[i],
              {
                y: 0,
                autoAlpha: 1,
                duration: 0.6,
                ease: "power2.out",
              },
              "<0.2",
            );
          }

          // Hold project i
          tl.to({}, { duration: 0.7 });

          // Exit text & blur of project i
          if (blurLayers[i]) {
            tl.to(
              blurLayers[i],
              {
                autoAlpha: 0,
                duration: 0.4,
                ease: "power2.in",
              },
              ">",
            );
          }

          addTextOut(i);

          if (contentRefs.current[i]) {
            tl.to(
              contentRefs.current[i],
              {
                autoAlpha: 0,
                duration: 0.2,
              },
              ">",
            );
          }
        }
      } else {
        // Only 1 project: exit text & blur before zoom out
        if (blurLayers[0]) {
          tl.to(
            blurLayers[0],
            {
              autoAlpha: 0,
              duration: 0.4,
              ease: "power2.in",
            },
            ">",
          );
        }

        addTextOut(0);

        if (contentRefs.current[0]) {
          tl.to(
            contentRefs.current[0],
            {
              autoAlpha: 0,
              duration: 0.2,
            },
            ">",
          );
        }
      }

      // Final phase: last project zooms out back to thumbnail and title returns
      const lastCard = projectCardRefs.current[lastIdx];
      const prevCards = projectCardRefs.current.slice(0, lastIdx);

      if (prevCards.length > 0) {
        tl.to(prevCards, { autoAlpha: 0, duration: 0.01 });
      }

      tl.set(lastCard, { clipPath: "none" });

      tl.to(lastCard, {
        top: () => getBounds().top,
        left: () => getBounds().left,
        width: () => getBounds().width,
        height: () => getBounds().height,
        borderRadius: 2,
        duration: 1.3,
        ease: "power2.inOut",
      });

      tl.to(
        titleWrapper,
        {
          autoAlpha: 1,
          duration: 1.0,
          ease: "power2.out",
        },
        "<0.2",
      );

      tl.to({}, { duration: 0.5 });

      return () => {
        splits.forEach((s) => s.revert());
      };
    }, section);

    // Fonts can change layout after first paint; just recalc trigger positions.
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

    return () => ctx.revert();
  }, [projects]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-screen min-h-[100dvh] overflow-hidden bg-primary text-white select-none"
    >
      {/* Project Cards (Zooming & Clipping Layers) */}
      <div className="absolute inset-0 w-full h-full pointer-events-none">
        {projects.map((project, idx) => (
          <div
            key={project.id || idx}
            ref={(el) => {
              projectCardRefs.current[idx] = el;
            }}
            className="absolute overflow-hidden will-change-[top,left,width,height,clip-path]"
          >
            <div
              ref={(el) => {
                imageWrapperRefs.current[idx] = el;
              }}
              className="relative w-full h-full will-change-transform"
            >
              {/* Sharp Base Image */}
              <Image
                src={project.image.src}
                alt={project.image.alt || project.title || "Project"}
                fill
                priority={idx === 0}
                sizes="100vw"
                className="object-cover"
              />

              {/* Figma-style progressive background blur:
                  bottom 30%, blur 0 -> 30px (top -> bottom), gradient 0 -> 50% black */}
              <div
                ref={(el) => {
                  blurOverlayRefs.current[idx] = el;
                }}
                className="absolute inset-x-0 bottom-0 h-[30%] pointer-events-none"
              >
                {BLUR_STEPS.map((blur, i) => {
                  const n = BLUR_STEPS.length;
                  const step = 100 / (n + 1);
                  const p0 = i * step;
                  const p1 = (i + 1) * step;
                  const p2 = Math.min((i + 2) * step, 100);
                  const p3 = Math.min((i + 3) * step, 100);
                  const mask = `linear-gradient(180deg, rgba(0,0,0,0) ${p0}%, rgba(0,0,0,1) ${p1}%, rgba(0,0,0,1) ${p2}%, rgba(0,0,0,0) ${p3}%)`;
                  return (
                    <div
                      key={blur}
                      className="absolute inset-0"
                      style={{
                        backdropFilter: `blur(${blur}px)`,
                        WebkitBackdropFilter: `blur(${blur}px)`,
                        maskImage: mask,
                        WebkitMaskImage: mask,
                      }}
                    />
                  );
                })}

                {/* Fill: linear gradient #000000 0% -> #000000 50% */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.5) 100%)",
                  }}
                />
              </div>
              <Watermark label="Artistic Impression" />
            </div>
          </div>
        ))}
      </div>

      {/* Quote & Caption Overlays */}
      <div className="absolute inset-0 z-30 pointer-events-none">
        {projects.map((project, idx) => (
          <div
            key={project.id || idx}
            ref={(el) => {
              contentRefs.current[idx] = el;
            }}
            className="absolute inset-x-0 bottom-8 sm:bottom-12 md:bottom-14 px-6 sm:px-12 flex flex-col items-center text-center justify-center pointer-events-none"
          >
            <div className="max-w-[1096px] mx-auto flex flex-col items-center">
              {/* pb-1 keeps italic descenders from being clipped by the line masks */}
              <p
                ref={(el) => {
                  quoteRefs.current[idx] = el;
                }}
                className="font-ramillas italic text-lg sm:text-xl md:text-2xl lg:text-[26px] xl:text-[34px] text-white leading-normal font-normal text-center pb-1"
              >
                {project.quote}
              </p>
              {project.title && (
                <span
                  ref={(el) => {
                    captionRefs.current[idx] = el;
                  }}
                  className="mt-2.5 sm:mt-3.5 font-jost text-[10px] sm:text-xs md:text-sm leading-normal lg:leading-5.5 uppercase text-secondary font-normal"
                >
                  {project.title}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Main Centered Section Title */}
      <div
        ref={titleWrapperRef}
        className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none px-4 text-center will-change-opacity"
      >
        <h2 className="font-ramillas text-2xl sm:text-4xl md:text-5xl lg:text-[54px] xl:text-[100px] uppercase text-white font-normal mb-2 sm:mb-4">
          {heading.line1}
        </h2>
        <div className="flex items-end justify-center flex-wrap gap-x-2 sm:gap-x-4 md:gap-x-6 gap-y-4">
          <span className="font-altesse text-4xl sm:text-6xl md:text-7xl lg:text-[88px] xl:text-[136px] text-white leading-none pr-1 sm:pr-2 md:pr-3">
            {heading.cursive}
          </span>
          {/* Exact anchor frame for thumbnail zoom, centered to "One" without affecting baseline/bottom */}
          <div className="relative self-stretch w-[100px] sm:w-[130px] md:w-[165px] lg:w-[195px] xl:w-[232px] mx-1 sm:mx-2 shrink-0 pointer-events-none">
            <div
              ref={thumbPlaceholderRef}
              className="absolute top-1/2 -translate-y-1/2 left-0 w-full h-[60px] sm:h-[78px] md:h-[99px] lg:h-[117px] xl:h-[127px] overflow-hidden pointer-events-none"
            />
          </div>
          <span className="font-ramillas text-2xl sm:text-4xl md:text-5xl lg:text-[54px] xl:text-[100px] uppercase text-white font-normal leading-none">
            {heading.line2}
          </span>
        </div>
      </div>
    </section>
  );
}
