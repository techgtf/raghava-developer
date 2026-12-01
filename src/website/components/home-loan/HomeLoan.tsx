"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import SectionBgVdo from "../common/SectionBgVdo";
import { registerGSAP, gsap, SplitText } from "@/website/utils/gsap";

export interface HomeLoanProps {
  data: {
    heading: {
      line1: string;
      line2: string;
      script: string;
    };
    description: string;
    elephantImage: string;
    elephantAlt: string;
    // each inner array is one row of pointers on desktop
    pointers: string[][];
  };
}

const HomeLoan = ({ data }: HomeLoanProps) => {
  const { heading, description, elephantImage, elephantAlt, pointers } = data;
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
        const st = (trigger: Element | string, start = "top 85%") => ({
          trigger,
          start,
          toggleActions: "play none none reverse",
        });

        // heading: left-to-right clip-path reveal
        q(".hl-line, .hl-script").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: "inset(-25% 100% -25% -10%)" },
            {
              clipPath: "inset(-25% -25% -25% -10%)",
              duration: 1.2,
              ease: "power3.inOut",
              scrollTrigger: st(el),
            },
          );
        });

        // description: line-by-line reveal
        const descEl = q(".hl-desc")[0];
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

        // elephant: rises out of a soft blur with a slight tilt and scale,
        // then drifts with scroll for depth
        const elephant = q(".hl-elephant")[0];
        const elephantImg = q(".hl-elephant-img")[0];
        if (elephant && elephantImg) {
          gsap.fromTo(
            elephantImg,
            {
              opacity: 0,
              y: 80,
              scale: 0.88,
              rotation: -5,
              filter: "blur(12px)",
              transformOrigin: "50% 100%",
            },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              rotation: 0,
              filter: "blur(0px)",
              duration: 1.8,
              ease: "expo.out",
              scrollTrigger: st(elephant, "top 85%"),
            },
          );
          gsap.to(elephant, {
            yPercent: -8,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          });
        }

        // pointers: each card tips up in 3D out of a blur, rows cascade,
        // and a gold sheen sweeps across once as it lands
        q(".hl-row").forEach((row) => {
          const pills = row.querySelectorAll<HTMLElement>(".hl-pill");
          const sheens = row.querySelectorAll<HTMLElement>(".hl-sheen");
          const tl = gsap.timeline({ scrollTrigger: st(row, "top 92%") });
          tl.fromTo(
            pills,
            {
              opacity: 0,
              y: 40,
              rotationX: -65,
              scale: 0.94,
              filter: "blur(8px)",
              transformOrigin: "50% 100%",
              transformPerspective: 800,
            },
            {
              opacity: 1,
              y: 0,
              rotationX: 0,
              scale: 1,
              filter: "blur(0px)",
              duration: 1.2,
              stagger: 0.14,
              ease: "expo.out",
            },
          ).fromTo(
            sheens,
            { xPercent: -120, opacity: 1 },
            {
              xPercent: 400,
              opacity: 0,
              duration: 1.1,
              stagger: 0.14,
              ease: "power2.inOut",
            },
            0.35,
          );
        });

        // background parallax
        gsap.to(q(".hl-bgvdo"), {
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
      className="relative w-full bg-[#F5F0E7] overflow-hidden py-12 lg:py-24"
    >
      <div
        aria-hidden
        className="hl-bgvdo absolute bottom-0 right-[-12%] lg:right-[-2%] opacity-16 pointer-events-none"
      >
        <SectionBgVdo videoClassName="rotate-210" />
      </div>

      <div className="app-container relative">
        <div className="flex flex-col lg:flex-row items-start lg:items-end lg:justify-between gap-6 lg:gap-10">
          <div className="flex items-start lg:items-end gap-4 lg:gap-8">
            <div className="hl-elephant shrink-0">
              <Image
                src={elephantImage}
                alt={elephantAlt}
                width={211}
                height={282}
                quality={100}
                className="hl-elephant-img w-24 sm:w-32 lg:w-[211px] h-auto"
                priority
              />
            </div>

            <div className="relative pt-2 lg:pt-8">
              <h2 className="hl-line font-ramillas uppercase font-light text-primary text-[clamp(17px,5.4vw,28px)] lg:text-[44px] leading-normal lg:leading-15.5 whitespace-nowrap">
                {heading.line1}
              </h2>
              <h2 className="hl-line font-ramillas uppercase font-light text-primary text-[clamp(17px,5.4vw,28px)] lg:text-[44px] leading-normal lg:leading-15.5 whitespace-nowrap ml-[3em] lg:ml-[4.5em]">
                {heading.line2}
              </h2>
              <span className="hl-script font-altesse block text-secondary text-6xl sm:text-7xl lg:text-[116px] leading-none ml-[10%] lg:ml-[20%]">
                {heading.script}
              </span>
            </div>
          </div>

          <p className="hl-desc font-jost tracking-[0.5px] text-[13px] leading-normal lg:mr-10 lg:leading-5 text-[#252824] lg:max-w-[378px] md:pt-4 lg:pt-0">
            {description}
          </p>
        </div>

        <div className="mt-12 lg:mt-24 flex flex-col items-center gap-3 lg:gap-12.5">
          {pointers.map((row, r) => (
            <div
              key={r}
              className="hl-row w-full lg:w-auto flex flex-wrap justify-center gap-3 lg:gap-12.5"
            >
              {row.map((label) => (
                <div key={label} className="hl-pill group cursor-default w-full max-w-[300px] lg:w-auto lg:max-w-none">
                  <div className="hl-pill-inner relative overflow-hidden flex items-center justify-center h-[44px] lg:h-[54px] w-full lg:w-auto lg:min-w-[224px] px-4 lg:px-12.5 border border-[#CE993E] rounded-tl-none rounded-tr-[28px] rounded-br-none rounded-bl-[28px] transition-colors duration-500 group-hover:bg-[#E59000]/8">
                    <span
                      aria-hidden
                      className="hl-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full"
                      style={{
                        background:
                          "linear-gradient(90deg, rgba(255,181,55,0) 0%, rgba(255,181,55,0.35) 50%, rgba(255,181,55,0) 100%)",
                      }}
                    />
                    <span className="font-jost uppercase text-[12px] lg:text-sm tracking-[0.5px] text-[#252824] text-center leading-normal lg:leading-5 whitespace-nowrap">
                      {label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
export default HomeLoan;
