"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import SectionBgVdo from "../common/SectionBgVdo";
import { registerGSAP, gsap, SplitText } from "@/website/utils/gsap";

export interface BankItem {
  name: string;
  logo?: string;
  width?: number;
  height?: number;
}

export interface ProjectBanks {
  id: string;
  name: string;
  banks: BankItem[];
}

export interface BankingPartnersProps {
  data: {
    heading: {
      line1: string;
      line2: string;
      script: string;
    };
    description: string;
    horseImage: string;
    horseAlt: string;
    banks?: BankItem[];
    projects?: ProjectBanks[];
    footerText: string;
  };
}

const MIN_HALF_ITEMS = 6;
const SECONDS_PER_ITEM = 5;

const buildMarqueeLoop = (items: BankItem[]): BankItem[] => {
  if (items.length === 0) return [];
  const half: BankItem[] = [];
  while (half.length < MIN_HALF_ITEMS) {
    half.push(...items);
  }
  return [...half, ...half];
};

const BankingPartners = ({ data }: BankingPartnersProps) => {
  const {
    heading,
    description,
    horseImage,
    horseAlt,
    banks = [],
    projects = [],
    footerText,
  } = data;
  const [activeProjectId, setActiveProjectId] = useState<string>(
    projects[0]?.id ?? "",
  );
  const activeBanks =
    projects.length > 0
      ? (projects.find((p) => p.id === activeProjectId)?.banks ?? banks)
      : banks;
  // duplicated for a seamless infinite loop
  const loop = buildMarqueeLoop(activeBanks);
  const halfCount = loop.length / 2;
  const marqueeDuration = `${Math.max(1, halfCount) * SECONDS_PER_ITEM}s`;
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGSAP();
    const root = rootRef.current;
    if (!root) return;
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    const splits: SplitText[] = [];

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        // every element owns its trigger and reverses when scrolled back out
        const st = (trigger: Element | string, start = "top 85%") => ({
          trigger,
          start,
          toggleActions: "play none none reverse",
        });

        // heading: left-to-right clip-path reveal
        q(".bp-line, .bp-script").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: "inset(-25% 100% -25% -10%)" },
            {
              // negative end insets so overflowing glyphs/swashes are never cut
              clipPath: "inset(-25% -25% -25% -10%)",
              duration: 1.2,
              ease: "power3.inOut",
              scrollTrigger: st(el),
            },
          );
        });

        // description: line-by-line reveal
        const descEl = q(".bp-desc")[0];
        if (descEl) {
          const split = new SplitText(descEl, {
            type: "lines",
            mask: "lines",
          });
          splits.push(split);
          gsap.fromTo(
            split.lines,
            { yPercent: 110, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.9,
              stagger: 0.12,
              ease: "power3.out",
              scrollTrigger: st(descEl),
            },
          );
        }
        // horse + slider share one identical tween and trigger so the horse
        // always stays resting on the slider edge
        gsap.fromTo(
          q(".bp-horse, .bp-slider"),
          { opacity: 0, y: 60 },
          {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: st(".bp-horse", "top 85%"),
          },
        );
        gsap.fromTo(
          q(".bp-logo"),
          { opacity: 0, y: 30, scale: 0.9 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            stagger: 0.06,
            ease: "power3.out",
            scrollTrigger: st(".bp-slider", "top 90%"),
          },
        );
        gsap.fromTo(
          q(".bp-rule-l, .bp-rule-r"),
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.2,
            ease: "power2.inOut",
            scrollTrigger: st(".bp-footer", "top bottom"),
          },
        );
        gsap.fromTo(
          q(".bp-footer"),
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: st(".bp-footer", "top bottom"),
          },
        );

        // background parallax
        gsap.to(q(".bp-bgvdo"), {
          yPercent: 15,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });
      }, root);

      return () => {
        ctx.revert();
        splits.forEach((s) => s.revert());
        splits.length = 0;
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      className="relative w-full bg-[#F5F0E7] overflow-hidden pt-12 lg:pt-20"
    >
      <div
        aria-hidden
        className="bp-bgvdo absolute top-0 right-[-12%] lg:right-[-5%] opacity-16 pointer-events-none"
      >
        <SectionBgVdo videoClassName="rotate-145" />
      </div>
      <div className="app-container relative">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
          {/* offsets are in em of the heading size so the layout scales as one unit */}
          <div className="relative lg:w-[60%] text-[clamp(17px,5.4vw,28px)] lg:text-[44px]">
            <h2 className="bp-line font-ramillas uppercase font-light text-primary leading-normal lg:leading-15.5 whitespace-nowrap">
              {heading.line1}
            </h2>
            <h2 className="bp-line font-ramillas uppercase font-light text-primary leading-normal lg:leading-15.5 whitespace-nowrap pl-[8.7em]">
              {heading.line2}
            </h2>
            <div className="pl-[4.2em] mt-[-0.65em]">
              <span className="bp-script font-altesse block text-secondary text-7xl lg:text-[116px] leading-none">
                {heading.script}
              </span>
            </div>
          </div>

          <p className="bp-desc font-jost tracking-[0.5px] text-[13px] leading-normal lg:leading-5 text-[#252824] lg:max-w-[378px] lg:mb-3">
            {description}
          </p>
        </div>

        <div className="bp-horse relative z-10 flex justify-center mt-8">
          <Image
            src={horseImage}
            alt={horseAlt}
            width={478}
            height={451}
            quality={100}
            className="w-65 md:w-90 lg:w-138.25 h-auto"
            priority
          />
        </div>
      </div>

      {/* slider */}
      <div className="bp-slider relative -mt-6 md:-mt-8 lg:-mt-12">
        <div
          className="relative overflow-hidden pt-10 pb-6 lg:pt-14 lg:pb-8"
          style={{
            background:
              "linear-gradient(90deg, rgba(245, 240, 231, 0) 0%, #DBDBDB 50%, rgba(245, 240, 231, 0) 100%)",
          }}
        >
          {projects.length > 0 && (
            <div
              role="tablist"
              aria-label="Project banking partners"
              className="relative z-20 max-w-[1440px] mx-auto px-4 lg:px-7.5 flex flex-wrap items-center justify-center gap-5 sm:gap-8 lg:gap-10 pb-4 mb-4 lg:mb-6"
            >
              {projects.map((project) => {
                const isActive = project.id === activeProjectId;
                return (
                  <button
                    key={project.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setActiveProjectId(project.id)}
                    className={`shrink-0 font-ramillas uppercase tracking-[1.2px] text-sm sm:text-base lg:text-lg pb-1.5 border-b-2 transition-colors duration-300 ${
                      isActive
                        ? "text-primary border-secondary font-medium"
                        : "text-primary/45 border-transparent hover:text-primary/80"
                    }`}
                  >
                    {project.name}
                  </button>
                );
              })}
            </div>
          )}

          <div
            key={activeProjectId || "default"}
            role="tabpanel"
            style={{ animationDuration: marqueeDuration }}
            className="bank-marquee-track flex w-max h-31.25 items-center"
          >
            {loop.map((bank, i) => (
              <div
                key={`${activeProjectId}-${bank.name}-${i}`}
                className="bp-logo relative shrink-0 flex items-center justify-center w-64 lg:w-[24vw] lg:min-w-67.5 h-full px-6"
              >
                {bank.logo ? (
                  <Image
                    src={bank.logo}
                    alt={bank.name}
                    width={bank.width ?? 200}
                    height={bank.height ?? 65}
                    style={{
                      width: bank.width ? bank.width : "auto",
                      height: "auto",
                    }}
                    className="max-w-[75%] max-h-full object-contain"
                  />
                ) : (
                  <span className="font-ramillas uppercase text-center text-primary text-base lg:text-xl tracking-[1.5px] leading-snug select-none">
                    {bank.name}
                  </span>
                )}
                <span
                  aria-hidden
                  className="absolute right-0 top-0 h-full w-px"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(255, 181, 55, 0) 0%, #FFB537 51.44%, rgba(255, 181, 55, 0) 100%)",
                  }}
                />
              </div>
            ))}
          </div>

          {/* edge masks */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 h-full w-16 lg:w-40 z-10 rotate-180"
            style={{
              background:
                "linear-gradient(270deg, #F4EFE6 0%, rgba(244, 239, 230, 0) 100%)",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute right-0 top-0 h-full w-16 lg:w-40 z-10"
            style={{
              background:
                "linear-gradient(270deg, #F4EFE6 0%, rgba(244, 239, 230, 0) 100%)",
            }}
          />

          {/* footer line (inside the same gradient background) */}
          <div className="relative z-20 flex items-center justify-center gap-4 lg:gap-6 pt-6 lg:pt-8">
            <span
              aria-hidden
              className="bp-rule-l h-px w-16 lg:w-27.25 origin-right"
              style={{
                background:
                  "linear-gradient(270deg, #FFA100 0%, rgba(255, 181, 55, 0) 100%)",
              }}
            />
            <p className="bp-footer font-ramillas text-primary text-base tracking-[0.5px] lg:text-lg text-center">
              {footerText}
            </p>
            <span
              aria-hidden
              className="bp-rule-r h-px w-16 lg:w-27.25 origin-left"
              style={{
                background:
                  "linear-gradient(90deg, #FFA100 0%, rgba(255, 181, 55, 0) 100%)",
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
export default BankingPartners;
