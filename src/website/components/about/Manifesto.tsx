"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { registerGSAP, gsap, SplitText } from "@/website/utils/gsap";

export interface ManifestoHeading {
  line1: string;
  line2: string;
  cursive: string;
}

export interface ManifestoCta {
  label: string;
  href: string;
}

export interface ManifestoImage {
  src: string;
  alt: string;
}

export interface ManifestoData {
  heading: ManifestoHeading;
  description: string;
  cta: ManifestoCta;
  image: ManifestoImage;
}

export interface ManifestoProps {
  data: ManifestoData;
}

export default function Manifesto({ data }: ManifestoProps) {
  const { heading, description, cta, image } = data;
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGSAP();

    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const HIDDEN = "inset(0% 100% 0% 0%)";
      const VISIBLE = "inset(0% 0% 0% 0%)";
      // Heading lines get extra room so cursive swashes and descenders aren't clipped
      const HEADING_HIDDEN = "inset(-25% 100% -25% -6%)";
      const HEADING_VISIBLE = "inset(-25% -6% -25% -6%)";

      // Split the description into words (keeps the justified alignment intact)
      const descSplit = SplitText.create(".js-description", {
        type: "words",
        mask: "words",
      });

      // Initial hidden state
      gsap.set(".js-image", { clipPath: HIDDEN, willChange: "clip-path" });
      // Slight zoom on the image inside the mask for a smoother, more fluid reveal
      gsap.set(".js-image img", { scale: 1.15, transformOrigin: "50% 100%" });
      gsap.set(".js-heading-line", {
        clipPath: HEADING_HIDDEN,
        willChange: "clip-path",
      });
      gsap.set(descSplit.words, { yPercent: 110 });
      gsap.set(".js-cta", { autoAlpha: 0, y: 12 });

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: section,
          start: "top 70%",
          toggleActions: "play none none reverse",
        },
      });

      // Smooth, balanced pacing: soft easing, moderate durations
      // Leopard image only: clip-path reveal, left to right (oval backdrop stays static)
      tl.to(".js-image", { clipPath: VISIBLE, duration: 1.5 }, 0)
        .to(".js-image img", { scale: 1, duration: 2, ease: "power2.out" }, 0)
        // Heading lines: clip-path reveal, left to right, staggered
        .to(
          ".js-heading-line",
          {
            clipPath: HEADING_VISIBLE,
            duration: 1.25,
            stagger: 0.16,
          },
          0.25,
        )
        // Description: split-text word reveal
        .to(
          descSplit.words,
          {
            yPercent: 0,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.03,
          },
          1.05,
        )
        .to(
          ".js-cta",
          { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out" },
          ">-0.4",
        );

      // Revert the split on cleanup (runs inside ctx.revert())
      return () => descSplit.revert();
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      // MOBILE FIX 1: pt-16 -> pt-20 (base/mobile only; sm: and lg: unchanged)
      className="relative w-full min-h-screen bg-primary flex items-center lg:items-end justify-center overflow-hidden pt-20 sm:pt-20 lg:pt-0 pb-12 sm:pb-16 lg:pb-0"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-20 xl:px-28 h-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center lg:items-end h-full lg:min-h-screen">
          {/* Left Column: Leopard (bleeds to the bottom edge) with elliptical gradient backdrop */}
          <div className="lg:col-span-6 flex justify-center items-end relative xl:-translate-x-9">
            <div className="relative flex items-end justify-center w-full max-w-[280px] min-[400px]:max-w-[320px] sm:max-w-[380px] lg:max-w-none lg:w-auto lg:h-[78vh] lg:aspect-[463/694]">
              {/* Elliptical gradient shape: slightly wider and taller than the leopard, anchored to the bottom */}
              {/* MOBILE FIX 2: h-[125%] -> h-[110%] sm:h-[125%] (125% from sm up, as before) */}
              <div
                className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[114%] h-[110%] sm:h-[125%] rounded-[50%] pointer-events-none z-0"
                style={{
                  background:
                    "linear-gradient(180deg, #12322C 0%, rgba(18, 50, 44, 0) 100%)",
                }}
              />

              {/* Leopard Mascot Image */}
              <div className="js-image relative z-10 w-full aspect-[463/694]">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 640px) 320px, (max-width: 1024px) 380px, 463px"
                  className="object-contain object-bottom pb-4"
                />
              </div>
            </div>
          </div>

          {/* Right Column: text block, vertically centered in the section */}
          <div className="lg:col-span-6 flex flex-col justify-center items-start lg:pl-6 xl:pl-14 self-center">
            <div className="w-full max-w-[519px] flex flex-col items-start">
              {/* Heading: all three lines share the block's left edge; line 1 is indented,
                  line 2 is pushed right, and the cursive word overlaps line 2 */}
              <div className="relative flex flex-col items-start select-none w-full">
                {/* Line 1 */}
                <h2 className="js-heading-line font-ramillas text-[length:clamp(1.5rem,8.6vw,2.5rem)] sm:text-4xl lg:text-[44px] uppercase text-white font-normal leading-none ml-[0.7em]">
                  {heading.line1}
                </h2>

                {/* Line 2 (shifted right) */}
                <span className="js-heading-line font-ramillas text-[length:clamp(1.5rem,8.6vw,2.5rem)] sm:text-4xl lg:text-[44px] uppercase text-white font-normal leading-none mt-[0.3em] ml-[3em] whitespace-nowrap">
                  {heading.line2}
                </span>

                {/* Line 3: cursive gold word, overlapping line 2 */}
                <span className="js-heading-line font-altesse text-[length:clamp(3rem,17.2vw,5rem)] sm:text-7xl md:text-8xl lg:text-[100px] text-secondary leading-none block mt-[-0.1em] sm:mt-[-0.18em] whitespace-nowrap ml-3 md:-ml-3">
                  {heading.cursive}
                </span>
              </div>

              {/* Description: justified, wide line spacing */}
              <p className="js-description font-jost w-full text-xs sm:text-sm font-light leading-normal lg:leading-7 text-white text-justify mt-10 sm:mt-14 lg:mt-[clamp(48px,15vh,150px)]">
                {description}
              </p>

              {/* CTA with underline */}
              <div className="js-cta mt-10 sm:mt-14 lg:mt-[clamp(32px,9vh,90px)]">
                <Link
                  href={cta.href}
                  className="group inline-flex flex-col items-start"
                >
                  <span className="inline-flex items-center gap-2.5 font-jost text-xs sm:text-sm uppercase text-white font-normal leading-normal lg:leading-6.5">
                    <span>{cta.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white stroke-[1.5] transition-transform duration-300 group-hover:translate-x-1.5" />
                  </span>
                  <span className="w-full h-px bg-secondary mt-2.5 block" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
