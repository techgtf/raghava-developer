"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap, registerGSAP, SplitText } from "@/website/utils/gsap";

export interface BenefitsData {
  tagline: string;
  heading: {
    line1: string;
    line2: string;
  };
  description: string;
  image: {
    src: string;
    alt: string;
  };
  /** Up to 5 labels, in design order: left-upper, left-lower, bottom, right-lower, right-upper */
  pointers: string[];
}

export interface BenefitsProps {
  data: BenefitsData;
  className?: string;
}

/* ---------- Config ---------- */

// Starting tilt of the gold border in degrees (positive = clockwise).
// Animates to 0 on scroll. Flip the sign if it leans the other way.
const BORDER_TILT_X = 10;
const BORDER_TILT_Y = 10;

// Frame proportions (height / width). Used to place dots on the curve.
const FRAME_RATIO = 767 / 465;

// Where the tagline + heading meet on scroll, as a fraction of the capsule height (0 = top).
const ALIGN_LINE = 0.27;

// How far labels travel while sliding in (px)
const LABEL_TRAVEL = 48;

// Glow behind the image. On scroll it rises by this fraction of the capsule height.
const GLOW_RISE = 0.25;

// Scroll animation: every tween shares this duration/ease and starts at 0,
// so everything runs at the same time.
const SCROLL_DURATION = 1;
const SCROLL_EASE = "power2.inOut";
// Pin length in scroll distance (shorter than before: no staggered sequence)
const SCROLL_PIN_END = "+=150%";

// Position on the bottom semicircle (degrees: 0 = right, 90 = bottom, 180 = left)
// and the side the label slides in from.
const POINTER_SLOTS: { angle: number; side: "left" | "right" | "bottom" }[] = [
  { angle: 166, side: "left" },
  { angle: 134, side: "left" },
  { angle: 90, side: "bottom" },
  { angle: 46, side: "right" },
  { angle: 14, side: "right" },
];

const pointerPosition = (deg: number) => {
  const rad = (deg * Math.PI) / 180;
  const x = 0.5 + 0.5 * Math.cos(rad);
  const yInWidths = FRAME_RATIO - 0.5 + 0.5 * Math.sin(rad);
  return {
    left: `${x * 100}%`,
    top: `${(yInWidths / FRAME_RATIO) * 100}%`,
  };
};

export default function Benefits({ data, className = "" }: BenefitsProps) {
  const sectionRef = useRef<HTMLElement>(null);

  const { tagline, heading, description, image } = data;
  const pointers = data.pointers.slice(0, POINTER_SLOTS.length);

  useEffect(() => {
    registerGSAP();

    const section = sectionRef.current;
    if (!section) return;

    const q = gsap.utils.selector(section);

    const splits: SplitText[] = [];

    /* ---- Intro (plays once when section enters) ---- */
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });

      // Tagline: left-to-right clip-path reveal (negative end insets so the
      // cursive swashes are never cut)
      tl.fromTo(
        "[data-benefit-tag-text]",
        { clipPath: "inset(-100% 100% -100% -10%)" },
        {
          clipPath: "inset(-100% -25% -100% -10%)",
          duration: 1.2,
          ease: "power3.inOut",
        },
        0,
      ).fromTo(
        "[data-benefit-frame]",
        { opacity: 0, scale: 0.94, y: 24 },
        { opacity: 1, scale: 1, y: 0, duration: 1.1, ease: "power2.out" },
        0.3,
      );

      // Heading + description: line-by-line SplitText reveal
      const lineReveal = (el: HTMLElement | null, at: number) => {
        if (!el) return;
        const split = new SplitText(el, { type: "lines", mask: "lines" });
        splits.push(split);
        tl.fromTo(
          split.lines,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.12,
            ease: "power3.out",
          },
          at,
        );
      };
      lineReveal(section.querySelector("[data-benefit-heading-text]"), 0.5);
      lineReveal(section.querySelector("[data-benefit-desc-text]"), 0.8);
    }, section);

    /* ---- Scroll-driven part ---- */
    const mm = gsap.matchMedia();

    // Desktop: pinned + scrubbed
    mm.add("(min-width: 1024px)", () => {
      const border = q("[data-benefit-border]");
      const frameEl = q("[data-benefit-frame-box]")[0] as
        | HTMLElement
        | undefined;
      const tagText = q("[data-benefit-tag-text]")[0] as
        | HTMLElement
        | undefined;
      const headingText = q("[data-benefit-heading-text]")[0] as
        | HTMLElement
        | undefined;
      const descText = q("[data-benefit-desc-text]");
      const dotWraps = q("[data-pointer-dot-wrap]") as HTMLElement[];
      const labelWraps = q("[data-pointer-label-wrap]") as HTMLElement[];
      const dots = q("[data-pointer-dot]");
      const labels = q("[data-pointer-label]");
      const glow = q("[data-benefit-glow]");

      if (!frameEl || !tagText || !headingText) return;

      // Place dots & labels directly on the SVG capsule's bottom semicircle
      // using the frame's actual rendered width/height (since lg:h-[80vh]
      // varies independently of w-[350px] across screen heights).
      const updatePointerPositions = () => {
        const w = frameEl.offsetWidth;
        const h = frameEl.offsetHeight;
        if (!w || !h) return;

        const r = (w - 2) / 2;
        const cx = w / 2;
        const cy = h - w / 2;

        POINTER_SLOTS.forEach((slot, i) => {
          const rad = (slot.angle * Math.PI) / 180;
          const left = `${cx + r * Math.cos(rad)}px`;
          const top = `${cy + r * Math.sin(rad)}px`;
          if (dotWraps[i]) {
            dotWraps[i].style.left = left;
            dotWraps[i].style.top = top;
          }
          if (labelWraps[i]) {
            labelWraps[i].style.left = left;
            labelWraps[i].style.top = top;
          }
        });
      };

      updatePointerPositions();
      const ro = new ResizeObserver(updatePointerPositions);
      ro.observe(frameEl);

      // Vertical centre of an element ignoring its own GSAP y offset,
      // so measurements stay correct at any scroll position.
      const centerY = (el: HTMLElement) =>
        el.getBoundingClientRect().top +
        el.getBoundingClientRect().height / 2 -
        Number(gsap.getProperty(el, "y") || 0);

      // How far the tagline (up) and heading (down) must travel to meet on one line
      const alignDeltas = () => {
        const frameRect = frameEl.getBoundingClientRect();
        const frameCenter = frameRect.top + frameRect.height / 2;
        const target = frameCenter - frameEl.offsetHeight * (0.5 - ALIGN_LINE);
        return {
          tag: target - centerY(tagText),
          heading: target - centerY(headingText),
        };
      };

      // Everything runs in parallel across the same scroll range
      const tl = gsap.timeline({
        defaults: { duration: SCROLL_DURATION, ease: SCROLL_EASE },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: SCROLL_PIN_END,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      // 1. Border straightens
      tl.fromTo(
        border,
        { x: BORDER_TILT_X, y: BORDER_TILT_Y },
        { x: 0, y: 0 },
        0,
      );

      // 2. Description fades out
      tl.to(descText, { opacity: 0, y: 12 }, 0);

      // 3. Tagline moves up, heading comes down to the same line
      tl.to(tagText, { y: () => alignDeltas().tag }, 0);
      tl.to(headingText, { y: () => alignDeltas().heading }, 0);

      // 3b. Glow behind the image moves a little higher
      tl.to(glow, { y: () => -frameEl.offsetHeight * GLOW_RISE }, 0);

      // 4. Dots come out from behind the image to the border
      tl.fromTo(
        dots,
        {
          opacity: 0,
          // start at the centre of the capsule (hidden behind the image)
          x: (_i: number, el: HTMLElement) => {
            const wrap = el.parentElement as HTMLElement;
            const box = wrap.parentElement as HTMLElement;
            return box.offsetWidth / 2 - wrap.offsetLeft;
          },
          y: (_i: number, el: HTMLElement) => {
            const wrap = el.parentElement as HTMLElement;
            const box = wrap.parentElement as HTMLElement;
            return box.offsetHeight / 2 - wrap.offsetTop;
          },
          scale: 0.4,
        },
        { opacity: 1, x: 0, y: 0, scale: 1 },
        0,
      );

      // 5. Labels slide in from their own sides, at the same time
      labels.forEach((label, i) => {
        const side = POINTER_SLOTS[i].side;
        const from =
          side === "left"
            ? { x: -LABEL_TRAVEL, y: 0 }
            : side === "right"
              ? { x: LABEL_TRAVEL, y: 0 }
              : { x: 0, y: LABEL_TRAVEL };

        tl.fromTo(
          label,
          { opacity: 0, ...from },
          { opacity: 1, x: 0, y: 0 },
          0,
        );
      });

      // 6. Short hold before the pin releases
      tl.to({}, { duration: 0.3 });

      return () => {
        ro.disconnect();
      };
    });

    // Mobile / tablet: no pin, border just straightens as it scrolls into view
    mm.add("(max-width: 1023px)", () => {
      gsap.fromTo(
        q("[data-benefit-border]"),
        { x: BORDER_TILT_X, y: BORDER_TILT_Y },
        {
          x: 0,
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: q("[data-benefit-frame]")[0],
            start: "top 80%",
            end: "center 45%",
            scrub: true,
          },
        },
      );
    });

    return () => {
      ctx.revert();
      mm.revert();
      splits.forEach((s) => s.revert());
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Benefits"
      className={`relative w-full overflow-hidden bg-primary py-16 sm:py-20 md:py-24 lg:flex lg:min-h-screen lg:items-center lg:py-8 text-white ${className}`.trim()}
    >
      <div className="relative mx-auto w-full app-container">
        <div className="grid grid-cols-1 items-center gap-8 text-center lg:grid-cols-[1fr_auto_1fr] lg:grid-rows-2 lg:gap-x-8 lg:gap-y-6 lg:text-left">
          {/* LEFT: Cursive tagline */}
          <div
            data-benefit-tag
            className="order-1 flex justify-center lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-center"
          >
            <span
              data-benefit-tag-text
              className="select-none font-altesse text-4xl lg:leading-15.5 tracking-[-1px] leading-normal lg:text-[116px] text-[#F9F4EE] whitespace-nowrap"
            >
              {tagline}
            </span>
          </div>

          {/* CENTER: Capsule frame (image is at least 380px wide on desktop) */}
          <div
            data-benefit-frame
            className="order-3 flex justify-center lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center"
          >
            <div
              data-benefit-frame-box
              className="relative aspect-[350/550] lg:aspect-auto h-auto md:h-[60vh] lg:h-[80vh] w-[240px] sm:w-[350px]"
            >
              {/* z-0: Golden glow behind the image (Figma: #FFB537, layer blur 200 = CSS blur 100px).
                  Wrapper handles positioning, inner span is what GSAP moves on scroll. */}
              <div
                className="pointer-events-none absolute left-1/2 top-[6%] z-15 h-[36%] w-[19.5%] -translate-x-1/2"
                aria-hidden="true"
              >
                <span
                  data-benefit-glow
                  className="block h-full w-full rounded-full bg-[#FFB537] blur-[100px] will-change-transform"
                />
              </div>

              {/* z-0: Gold gradient border (tilted by default, straightens on scroll).
                  SVG capsule stroked with the Figma gradient (179.53deg ≈ top → bottom). */}
              <div
                data-benefit-border
                className="absolute inset-0 z-0 will-change-transform"
                aria-hidden="true"
              >
                <svg className="h-full w-full overflow-visible blur-[0.5px]">
                  <defs>
                    <linearGradient
                      id="benefit-border-gradient"
                      x1="0.5"
                      y1="0"
                      x2="0.492"
                      y2="1"
                    >
                      <stop offset="6.09%" stopColor="#FFB537" />
                      <stop offset="46.33%" stopColor="#FFA100" />
                      <stop offset="92.38%" stopColor="#FFA100" />
                    </linearGradient>
                  </defs>
                  {/* rx="50%" is clamped to half the width → capsule ends */}
                  <rect
                    x="1"
                    y="1"
                    rx="50%"
                    fill="none"
                    stroke="url(#benefit-border-gradient)"
                    // 1px anti-aliased curves render dimmer than the solid
                    // dots; 2px reads as the same #FFA100
                    strokeWidth="1"
                    shapeRendering="geometricPrecision"
                    style={{
                      width: "calc(100% - 2px)",
                      height: "calc(100% - 2px)",
                    }}
                  />
                </svg>
              </div>

              {/* z-[1]: Dots sit BEHIND the image and slide out to the border */}
              {pointers.map((label, i) => (
                <div
                  key={`dot-${label}-${i}`}
                  data-pointer-dot-wrap
                  className="pointer-events-none absolute z-[1] hidden -translate-x-1/2 -translate-y-1/2 lg:block"
                  style={pointerPosition(POINTER_SLOTS[i].angle)}
                  aria-hidden="true"
                >
                  <span
                    data-pointer-dot
                    className="block h-2.5 w-2.5 rounded-full bg-[#FFA100] opacity-0"
                  />
                </div>
              ))}

              {/* z-10: Image (frame minus 10px on each side, so min 380px wide) */}
              <div className="absolute inset-2.5 z-10 overflow-hidden rounded-full">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 640px) 240px, (max-width: 768px) 300px, (max-width: 1024px) 400px, 52vh"
                  className="object-cover object-center"
                  priority
                />
              </div>

              {/* z-20: Labels (desktop only) */}
              {pointers.map((label, i) => {
                const slot = POINTER_SLOTS[i];
                return (
                  <div
                    key={`label-${label}-${i}`}
                    data-pointer-label-wrap
                    className={[
                      "pointer-events-none absolute z-20 hidden lg:block",
                      slot.side === "left" &&
                        "-translate-x-full -translate-y-1/2 pr-8 xl:pr-12",
                      slot.side === "right" && "-translate-y-1/2 pl-8 xl:pl-12",
                      slot.side === "bottom" && "-translate-x-1/2 pt-4",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    style={pointerPosition(slot.angle)}
                  >
                    <span
                      data-pointer-label
                      className={`block whitespace-nowrap font-ramillas font-light tracking-wide text-white opacity-0 text-lg lg:text-[clamp(15px,1.45vw,28px)] ${
                        slot.side === "left"
                          ? "text-right"
                          : slot.side === "bottom"
                            ? "text-center"
                            : "text-left"
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT TOP: Heading */}
          <div
            data-benefit-heading
            className="order-2 flex flex-col items-center lg:order-0 lg:col-start-3 lg:row-start-1 lg:mt-[12vh] lg:w-[clamp(320px,26vw,423px)] lg:items-end lg:self-start lg:justify-self-start"
          >
            <h2
              data-benefit-heading-text
              className="w-fit font-ramillas text-2xl font-light uppercase text-[#F9F4EE] sm:text-3xl leading-normal"
            >
              <span className="block whitespace-nowrap">{heading.line1}</span>
              <span className="block whitespace-nowrap mt-1 sm:mt-1.5 lg:pl-[1.2em] text-[#F9F4EE]">
                {heading.line2}
              </span>
            </h2>
          </div>

          {/* RIGHT BOTTOM: Description */}
          <div
            data-benefit-desc
            className="order-4 flex flex-col items-center lg:order-none lg:col-start-3 lg:row-start-2 lg:mb-[12vh] lg:w-[clamp(320px,26vw,500px)] lg:items-end lg:self-end lg:justify-self-start"
          >
            <p
              data-benefit-desc-text
              className="max-w-md font-jost text-xs font-light tracking-[0.5px] leading-normal lg:leading-5 text-[#F9F4EE] sm:text-sm md:text-[13px] lg:w-[86%] lg:max-w-none lg:text-left"
            >
              {description}
            </p>
          </div>

          {/* Mobile / tablet: simple list instead of pointers */}
          <ul className="order-5 flex flex-col items-start gap-3 lg:hidden">
            {pointers.map((label, i) => (
              <li
                key={`m-${label}-${i}`}
                className="flex items-center gap-3 font-ramillas text-lg font-light tracking-wide text-white"
              >
                <span
                  className="h-2 w-2 rounded-full bg-secondary"
                  aria-hidden="true"
                />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
