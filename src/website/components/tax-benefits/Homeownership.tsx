"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { registerGSAP, gsap, SplitText } from "@/website/utils/gsap";

export interface HomeownershipBenefit {
  title: string;
  description: string;
}

export interface HomeownershipProps {
  data: {
    heading: {
      line1: string;
      line2: string;
      cursive: string;
    };
    description: string;
    image: {
      src: string;
      alt: string;
    };
    benefits: HomeownershipBenefit[];
    autoplayMs: number;
  };
}

const HomeIcon = () => (
  <svg
    viewBox="2.3 6.8 37.4 37.4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="h-10 w-10 shrink-0"
  >
    {/* house */}
    <path d="M13 20.5 24 11l11 9.5" />
    <path d="M16 18v9.5M32 18v9.5" />
    <path d="M29 14.5V10.5h2.5v6.2" />
    {/* percent */}
    <circle cx="21" cy="19.5" r="1.3" />
    <circle cx="27" cy="25" r="1.3" />
    <path d="M27.5 18.5 20.5 26" />
    {/* hand */}
    <path d="M3 31.5h4.5v9H3" />
    <path d="M7.5 33h4.5l3.5-2.5h7a2 2 0 0 1 0 4h-6" />
    <path d="M22.5 34.3 31 32l5-3.5a2 2 0 0 1 2.6 3l-6.6 6-9 2.5H7.5" />
  </svg>
);

// Per-position look for |offset| 0 (active), 1 (side), 2 (edge)
// Side cards: left/right edges stay vertical, the card is sheared (skewY) so its
// top and bottom slope down towards the active card, and a mild rotateY makes
// the edge nearest the active card slightly taller.
// Edge cards: a flat, narrow sliver (scaleX) with the same shear.
const SKEW_Y = [0, 6.7, 6.7];
const ROTATE_Y = [0, 39.2, 0];
const SCALE_X = [1, 1, 0.25];
const SCALE_Y = [1, 0.775, 0.85];

// Responsive offsets per position (index = |offset|); left cards use LEFT_X
const RIGHT_X = [
  "",
  "translate-x-[231px] lg:translate-x-[313px]",
  "translate-x-[364px] lg:translate-x-[492px]",
];
const LEFT_X = [
  "",
  "-translate-x-[231px] lg:-translate-x-[313px]",
  "-translate-x-[364px] lg:-translate-x-[492px]",
];
const SHIFT_Y = [
  "",
  "-translate-y-[13px] lg:-translate-y-[18px]",
  "-translate-y-[44px] lg:-translate-y-[60px]",
];
const ACTIVE_PAD = "px-6 pt-10 pb-8 lg:px-8 lg:pt-14 lg:pb-11";
const SIDE_PAD =
  "px-[15px] pt-[75px] pb-14 lg:px-5 lg:pt-[102px] lg:pb-[76px]";
const SIDE_INSET =
  "-inset-y-[31px] inset-x-[9px] lg:-inset-y-[42px] lg:inset-x-3";

// edge cards fade out towards the slider's start / end
const START_FADE =
  "linear-gradient(270deg, #FFEBD4 0%, rgba(255, 235, 212, 0) 100%)";
const END_FADE =
  "linear-gradient(90deg, #FFEBD4 0%, rgba(255, 235, 212, 0) 100%)";

const Homeownership = ({ data }: HomeownershipProps) => {
  const { heading, description, image, benefits, autoplayMs } = data;
  const total = benefits.length;
  const [slide, setSlide] = useState({ active: 0, prev: 0 });
  const { active, prev } = slide;
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGSAP();
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const HEAD_HIDDEN = "inset(-25% 100% -25% -6%)";
        const HEAD_VISIBLE = "inset(-25% -6% -25% -6%)";

        const descSplit = SplitText.create(".js-ho-desc", {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self: { lines: Element[] }) =>
            gsap.fromTo(
              self.lines,
              { yPercent: 110 },
              {
                yPercent: 0,
                duration: 1,
                ease: "power3.out",
                stagger: 0.12,
                scrollTrigger: {
                  trigger: ".js-ho-desc",
                  start: "top 88%",
                  toggleActions: "play none none reverse",
                },
              },
            ),
        });

        gsap.set(".js-ho-line", { clipPath: HEAD_HIDDEN, willChange: "clip-path" });
        gsap.set(".js-ho-image", {
          clipPath: "inset(100% 0% 0% 0%)",
          willChange: "clip-path",
        });
        gsap.set(".js-ho-image img", { scale: 1.2, transformOrigin: "50% 100%" });
        gsap.set(".js-ho-slider", { autoAlpha: 0, y: 80 });

        const trigger = (el: string, start = "top 85%") => ({
          trigger: el,
          start,
          toggleActions: "play none none reverse",
        });

        // each element reveals on its own scroll trigger (no shared timeline / stagger)
        gsap.utils.toArray<HTMLElement>(".js-ho-line").forEach((line) => {
          gsap.to(line, {
            clipPath: HEAD_VISIBLE,
            duration: 1.25,
            ease: "power2.inOut",
            scrollTrigger: trigger(line as unknown as string, "top 88%"),
          });
        });

        gsap.to(".js-ho-image", {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.5,
          ease: "power2.inOut",
          scrollTrigger: trigger(".js-ho-image", "top 80%"),
        });
        gsap.to(".js-ho-image img", {
          scale: 1,
          duration: 2,
          ease: "power2.out",
          scrollTrigger: trigger(".js-ho-image", "top 80%"),
        });

        gsap.to(".js-ho-slider", {
          autoAlpha: 1,
          y: 0,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: trigger(".js-ho-slider", "top 85%"),
        });

        // subtle scroll parallax on the leopard
        gsap.to(".js-ho-image img", {
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        });

        return () => descSplit.revert();
      }, section);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const goTo = (next: number) =>
    setSlide((s) => (s.active === next ? s : { active: next, prev: s.active }));

  useEffect(() => {
    if (total < 2) return;
    const id = setTimeout(
      () =>
        setSlide((s) => ({ active: (s.active + 1) % total, prev: s.active })),
      autoplayMs,
    );
    return () => clearTimeout(id);
  }, [active, total, autoplayMs]);

  // shortest circular distance of card i from the given active index
  const offsetFrom = (i: number, from: number) => {
    let d = i - from;
    if (d > total / 2) d -= total;
    if (d < -total / 2) d += total;
    return d;
  };

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#F5F0E7] px-4 pt-16 pb-8 sm:px-8 lg:px-16 lg:pt-24"
    >
      <div className="app-container">
        {/* Heading + description */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="w-fit select-none">
            {/* sizes are in em of each line's own font so the stagger scales */}
            <span className="js-ho-line block font-ramillas text-3xl font-light uppercase leading-none text-primary sm:text-4xl md:text-[40px] lg:text-[44px]">
              {heading.line1}
            </span>
            <span className="js-ho-line mt-[0.6em] block pl-[3.5em] font-ramillas text-3xl font-light uppercase leading-none text-primary sm:text-4xl md:pl-[6.3em] md:text-[40px] lg:text-[44px]">
              {heading.line2}
            </span>
            <span className="js-ho-line -mt-[0.1em] block pl-[0.3em] font-altesse text-6xl leading-[1.15] tracking-[-1px] text-[#C3A272] sm:text-7xl md:pl-[0.73em] md:text-8xl lg:text-[116px]">
              {heading.cursive}
            </span>
          </h2>
          <p className="js-ho-desc max-w-[440px] font-jost text-[13px] font-normal leading-normal lg:leading-5.5 text-[#252824] lg:mb-[18px]">
            {description}
          </p>
        </div>

        {/* Leopard */}
        <div className="js-ho-image relative z-0 mx-auto lg:mt-0 mt-8 flex w-full max-w-[714px] justify-center lg:mb-8">
          <Image
            src={image.src}
            alt={image.alt}
            width={900}
            height={900}
            priority
            quality={100}
            className="h-auto w-full select-none"
            style={{
              maskImage:
                "linear-gradient(to bottom, #000 70%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, #000 70%, transparent 100%)",
            }}
          />
        </div>

        {/* Cards slider */}
        <div
          className="js-ho-slider relative z-10 mx-auto -mt-8 flex h-[360px] w-full max-w-[1070px] items-center justify-center overflow-x-clip lg:-mt-12 lg:h-[480px]"
          role="listbox"
          aria-label={heading.cursive}
        >
          {benefits.map((item, i) => {
            const offset = offsetFrom(i, active);
            const prevOffset = offsetFrom(i, prev);
            const abs = Math.min(Math.abs(offset), 2);
            const sign = Math.sign(offset);
            const isActive = offset === 0;
            const isSide = Math.abs(offset) === 1;
            const isEdge = Math.abs(offset) === 2;
            const hidden = Math.abs(offset) > 2;
            // card wrapping from one end to the other: move it without animating
            const wrapped = Math.abs(offset - prevOffset) > 2;

            return (
              <button
                key={i}
                type="button"
                role="option"
                aria-selected={isActive}
                tabIndex={hidden ? -1 : 0}
                onClick={() => goTo(i)}
                className={`absolute h-[285px] w-[240px] text-left lg:h-[386px] lg:w-[325px] ${
                  sign < 0 ? LEFT_X[abs] : RIGHT_X[abs]
                } ${SHIFT_Y[abs]}`}
                style={{
                  transform: `skewY(${
                    -sign * SKEW_Y[abs]
                  }deg) perspective(3300px) rotateY(${
                    sign * ROTATE_Y[abs]
                  }deg) scale(${SCALE_X[abs]}, ${SCALE_Y[abs]})`,
                  opacity: hidden ? 0 : 1,
                  zIndex: 10 - abs,
                  pointerEvents: hidden ? "none" : "auto",
                  cursor: isActive ? "default" : "pointer",
                  transition: wrapped
                    ? "none"
                    : "transform 700ms cubic-bezier(0.22,1,0.36,1), translate 700ms cubic-bezier(0.22,1,0.36,1), opacity 500ms",
                }}
              >
                {/* Frame: side cards are narrower + taller before being scaled down */}
                <div
                  className={`absolute ${isSide ? SIDE_INSET : "inset-0"}`}
                  style={{
                    transition: wrapped
                      ? "none"
                      : "inset 700ms cubic-bezier(0.22,1,0.36,1)",
                  }}
                >
                  {/* Ellipse shadow below the card */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-full left-1/2 mt-4 h-6 w-[84%] -translate-x-1/2 rounded-[50%] bg-[#B5B5B5] blur-[15px] transition-opacity duration-500 lg:mt-5 lg:h-7"
                    style={{ opacity: isEdge ? 0.3 : 0.5 }}
                  />

                  {/* Card surface */}
                  <div
                    className={`relative flex h-full flex-col overflow-hidden rounded-[20px] ${
                      isSide ? SIDE_PAD : ACTIVE_PAD
                    } ${
                      isActive
                        ? "bg-primary noise text-[#F9F4EE]"
                        : isEdge
                          ? "text-primary"
                          : "bg-[#FFEBD4] noise-dark text-primary"
                    }`}
                    style={{
                      background: isEdge
                        ? sign < 0
                          ? START_FADE
                          : END_FADE
                        : undefined,
                      transition: wrapped
                        ? "none"
                        : "padding 700ms cubic-bezier(0.22,1,0.36,1), background-color 700ms, color 700ms",
                    }}
                  >
                    <div
                      className="flex h-full flex-col transition-opacity duration-500"
                      style={{ opacity: isEdge || hidden ? 0 : 1 }}
                    >
                      <HomeIcon />
                      <h3 className="mt-5 font-ramillas text-xl font-light leading-normal lg:mt-6 lg:text-[24px] lg:leading-8">
                        {item.title}
                      </h3>
                      <p
                        className={`mt-auto line-clamp-6 font-jost text-xs font-light leading-normal tracking-[0.3px] lg:text-[13px] lg:leading-5 ${
                          isActive ? "text-[#F9F4EE]" : "text-primary"
                        }`}
                      >
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
export default Homeownership;
