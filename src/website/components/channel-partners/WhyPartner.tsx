"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import Image from "next/image";
import { gsap, registerGSAP, SplitText } from "@/website/utils/gsap";

export interface WhyPartnerCardItem {
  id: number;
  title: string;
  description: string;
  icon?: string;
  activeIcon?: string;
}

export interface WhyPartnerHeaderData {
  mascot?: {
    src: string;
    alt?: string;
  };
  title?: {
    line1?: string;
    cursive?: string;
    line2?: string;
  };
  description?: string;
}

export interface WhyPartnerData {
  header?: WhyPartnerHeaderData;
  cards: WhyPartnerCardItem[];
}

export interface WhyPartnerProps {
  data: WhyPartnerData | WhyPartnerCardItem[];
}

const AUTO_SCROLL_INTERVAL = 3000;
const DURATION = 700;
const EASE = "cubic-bezier(0.25, 1, 0.5, 1)";

// Card content is always laid out at its "big" size and scaled with transforms,
// so text never re-wraps or jumps while the card is resizing.
const PAD = 28; // card padding (px)
const TITLE_SCALE = 22 / 28; // inactive title size relative to the active one
const ICON_SCALE = 38 / 48; // inactive icon size relative to the active one

interface Sizes {
  viewport: number; // visible carousel width
  w: number; // inactive card width
  h: number; // inactive card height
  aw: number; // active card width
  ah: number; // active card height
  gap: number;
}

interface PartnerCardProps {
  item: WhyPartnerCardItem;
  isActive: boolean;
  width: number;
  height: number;
  baseWidth: number; // inactive card width
  activeWidth: number; // active card width
  animate: boolean;
  onClick: () => void;
}

function PartnerCard({
  item,
  isActive,
  width,
  height,
  baseWidth,
  activeWidth,
  animate,
  onClick,
}: PartnerCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glowARef = useRef<HTMLDivElement>(null);
  const glowBRef = useRef<HTMLDivElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const prevActiveRef = useRef<boolean | null>(null);
  const animateRef = useRef(animate);

  // Keep the latest `animate` in a ref (updated in an effect, not during render).
  // Declared before the text-animation effect so it always runs first.
  useEffect(() => {
    animateRef.current = animate;
  }, [animate]);

  // Fixed layout widths: text wraps the same way in every state
  const titleWidth = (baseWidth - PAD * 2) / TITLE_SCALE;
  const descWidth = activeWidth - PAD * 2;

  // Description split into words so they can cascade in one by one
  const words = useMemo(
    () => item.description.split(" ").filter(Boolean),
    [item.description],
  );

  useEffect(() => {
    registerGSAP();
    const glowA = glowARef.current;
    const glowB = glowBRef.current;
    if (!glowA || !glowB || !cardRef.current) return;

    const ctx = gsap.context(() => {
      gsap.killTweensOf([glowA, glowB]);
      if (isActive) {
        gsap.to(glowA, {
          opacity: 1,
          scale: 1,
          duration: 1.1,
          ease: "power2.out",
        });
        gsap.to(glowB, {
          opacity: 1,
          scale: 1,
          duration: 1.1,
          ease: "power2.out",
        });
        gsap.to(glowA, {
          xPercent: -20,
          yPercent: 24,
          duration: 5,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
        gsap.to(glowB, {
          xPercent: 12,
          yPercent: -10,
          duration: 4.5,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
      } else {
        gsap.to([glowA, glowB], {
          opacity: 0,
          scale: 0.7,
          duration: 0.45,
          ease: "power2.out",
        });
      }
    }, cardRef);

    return () => ctx.kill();
  }, [isActive]);

  // ---------- Description words animation ----------
  useEffect(() => {
    registerGSAP();
    const desc = descRef.current;
    if (!desc || !cardRef.current) return;

    const wordEls = Array.from(
      desc.querySelectorAll<HTMLElement>("[data-word]"),
    );
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // Only animate real state changes. Skip the first render, reduced motion,
    // and the silent infinite-wrap jump (animate === false), so text never replays.
    const changed =
      prevActiveRef.current !== null && prevActiveRef.current !== isActive;
    prevActiveRef.current = isActive;
    const skip = !changed || reduceMotion || !animateRef.current;

    const ctx = gsap.context(() => {
      gsap.killTweensOf(wordEls);

      if (skip) {
        gsap.set(wordEls, { opacity: isActive ? 1 : 0, y: 0, filter: "none" });
        return;
      }

      if (isActive) {
        // Words focus in one after another once the card has opened up
        gsap.fromTo(
          wordEls,
          { opacity: 0, y: 14, filter: "blur(6px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.8,
            ease: "power3.out",
            stagger: { each: 0.014 },
            delay: 0.3,
            clearProps: "filter",
          },
        );
      } else {
        // Words drop away quickly before the card collapses
        gsap.to(wordEls, {
          opacity: 0,
          y: 6,
          duration: 0.25,
          ease: "power2.in",
          stagger: { each: 0.003 },
        });
      }
    }, cardRef);

    return () => ctx.kill();
  }, [isActive]);

  return (
    <div
      ref={cardRef}
      data-card
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={item.title}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      style={{
        width,
        height,
        padding: PAD,
        transition: animate
          ? `width ${DURATION}ms ${EASE}, height ${DURATION}ms ${EASE}, background-color 500ms, border-color 500ms`
          : "none",
      }}
      className={`relative flex shrink-0 cursor-pointer select-none flex-col justify-between overflow-hidden border ${
        isActive
          ? "border-primary bg-primary text-white"
          : "border-[#9D9D9D] bg-transparent text-primary hover:border-primary/50"
      }`}
    >
      {/* Monotone noise (Figma: size 0.5, density 100%, #FFFFFF @ 12%) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5]"
        style={{
          opacity: isActive ? 0.12 : 0,
          transition: "opacity 500ms",
          backgroundSize: "100px 100px",
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Glows */}
      <div
        ref={glowARef}
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full opacity-0"
        style={{
          // Figma Ellipse 1: 52.15×142.44, rotated -31.79°, layer blur 200
          // (positions are % of the 350×455 active card)
          width: "14.9%",
          height: "31.3%",
          top: "-14.6%",
          left: "88.3%",
          rotate: "31.79deg",
          backgroundColor: "#FFB537",
          filter: "blur(100px)",
        }}
      />
      <div
        ref={glowBRef}
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full opacity-0"
        style={{
          // Figma Ellipse 2: 28×340 rotated -90° (→ 340×28), top 417, left 4, layer blur 140
          width: "97.1%",
          height: "6.2%",
          top: "91.6%",
          left: "1.1%",
          backgroundColor: "#FFB537",
          filter: "blur(70px)",
        }}
      />

      {/* Icon: always full size, scaled down when inactive, icons crossfade */}
      <div className="relative z-10">
        <div
          className="relative h-12 w-12"
          style={{
            transform: `scale(${isActive ? 1 : ICON_SCALE})`,
            transformOrigin: "left top",
            transition: animate ? `transform ${DURATION}ms ${EASE}` : "none",
          }}
        >
          <Image
            src={item.icon ?? "/channel-partners/why-partner/building-dark.svg"}
            alt=""
            fill
            className="object-contain"
            style={{
              opacity: isActive ? 0 : 1,
              transition: animate ? "opacity 500ms" : "none",
            }}
          />
          <Image
            src={
              item.activeIcon ??
              "/channel-partners/why-partner/building-dark.svg"
              // "/channel-partners/why-partner/building-light.svg"
            }
            alt=""
            fill
            className="object-contain brightness-0 invert"
            style={{
              opacity: isActive ? 1 : 0,
              transition: animate ? "opacity 500ms" : "none",
            }}
          />
        </div>
      </div>

      {/* Title + description */}
      <div className="relative z-10 flex flex-col justify-end">
        {/* Title is laid out at the active size and scaled, so it never re-wraps */}
        <h3
          className={`font-ramillas font-light text-[28px] tracking-[-1px] ${
            isActive ? "text-[#F9F4EE]" : "text-primary"
          }`}
          style={{
            width: titleWidth,
            transform: `scale(${isActive ? 1 : TITLE_SCALE})`,
            transformOrigin: "left bottom",
            willChange: "transform",
            transition: animate
              ? `color 500ms, transform ${DURATION}ms ${EASE}`
              : "none",
          }}
        >
          {item.title}
        </h3>

        {/* Row height animates to the real content height (0fr -> 1fr), on the
            same curve as the card, so the title glides instead of jumping */}
        <div
          className="grid"
          style={{
            gridTemplateRows: isActive ? "1fr" : "0fr",
            transition: animate
              ? `grid-template-rows ${DURATION}ms ${EASE}`
              : "none",
          }}
        >
          <div className="min-h-0 overflow-hidden">
            <div style={{ width: descWidth, paddingTop: 14 }}>
              <p
                ref={descRef}
                className="font-jost text-[13px] font-light leading-5 tracking-[0.3px] text-[#F9F4EE]"
              >
                {words.map((word, i) => (
                  <React.Fragment key={i}>
                    <span
                      data-word
                      className="inline-block will-change-transform"
                    >
                      {word}
                    </span>{" "}
                  </React.Fragment>
                ))}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WhyPartner({ data }: WhyPartnerProps) {
  const cards = useMemo(
    () => (Array.isArray(data) ? data : (data?.cards ?? [])),
    [data],
  );
  const header = !Array.isArray(data) ? data?.header : undefined;
  const len = cards.length;

  const sectionRef = useRef<HTMLElement>(null);
  const outerRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);

  // 5 sets; currentIndex is normalised back into the middle set after every move
  const clonedItems = useMemo(
    () => (len > 0 ? Array.from({ length: 5 }, () => cards).flat() : []),
    [cards, len],
  );

  const [currentIndex, setCurrentIndex] = useState(len > 0 ? len + 1 : 0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  // If cards count changes, adjust currentIndex during render (prevents cascading effects)
  const [prevLen, setPrevLen] = useState(len);
  if (prevLen !== len) {
    setPrevLen(len);
    setCurrentIndex(len > 0 ? len + 1 : 0);
  }

  const [sizes, setSizes] = useState<Sizes>({
    viewport: 800,
    w: 280,
    h: 342,
    aw: 350,
    ah: 455,
    gap: 40,
  });

  // ---------- Responsive sizing ----------
  const handleResize = useCallback(() => {
    if (!outerRef.current) return;
    const width = outerRef.current.clientWidth;

    let w: number, aw: number, gap: number;
    if (width < 640) {
      aw = Math.min(width - 64, 300);
      w = Math.round(aw * 0.8);
      gap = 16;
    } else if (width < 1024) {
      aw = 300;
      w = 240;
      gap = 24;
    } else {
      aw = 350;
      w = 280;
      gap = 40;
    }

    const h = Math.round(w * 1.22);
    const ah = Math.round(aw * 1.3);
    // Show exactly 3 cards on tablet/desktop, let neighbours peek on mobile
    const exact = w * 2 + aw + gap * 2;
    const viewport = width < 640 ? width : Math.min(width, exact);

    setSizes({ viewport, w, h, aw, ah, gap });
  }, []);

  useEffect(() => {
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [handleResize]);

  // ---------- Mascot float ----------
  useEffect(() => {
    registerGSAP();
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.to("[data-mascot-float]", {
        y: -8,
        duration: 3.2,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    }, section);

    return () => ctx.revert();
  }, []);

  // ---------- Scroll entrances: every element has its own ScrollTrigger ----------
  useEffect(() => {
    registerGSAP();
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let descSplit: SplitText | undefined;
    const ctx = gsap.context(() => {
      // Shared helper: one tween + one ScrollTrigger per element
      const reveal = (
        target: gsap.TweenTarget,
        from: gsap.TweenVars,
        to: gsap.TweenVars,
        start = "top 85%",
        trigger?: Element | string,
      ) =>
        gsap.fromTo(target, from, {
          ...to,
          scrollTrigger: {
            trigger: (trigger ?? target) as Element | string,
            start,
            toggleActions: "play none none reverse",
          },
        });

      // Leopard rises, scales up and sharpens into focus
      reveal(
        "[data-leopard-in]",
        { y: 120, scale: 0.85, opacity: 0, filter: "blur(12px)" },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          filter: "blur(0px)",
          duration: 1.4,
          ease: "power4.out",
          clearProps: "filter",
        },
        "top 80%",
      );

      // Each title line gets its own trigger and its own delay
      gsap.utils
        .toArray<HTMLElement>("[data-title-line]")
        .forEach((line, i) => {
          reveal(
            line,
            { clipPath: "inset(-25% 100% -25% -10%)" },
            {
              // left-to-right reveal; negative end insets so swashes/overflow aren't cut
              clipPath: "inset(-25% -25% -25% -10%)",
              duration: 1.2,
              delay: i * 0.2,
              ease: "power3.inOut",
            },
            "top 90%",
          );
        });

      // Description: line-by-line reveal
      const descEl = section.querySelector<HTMLElement>("[data-desc]");
      if (descEl) {
        const split = new SplitText(descEl, { type: "lines", mask: "lines" });
        descSplit = split;
        reveal(
          split.lines,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.12,
            ease: "power3.out",
          },
          "top 92%",
          descEl,
        );
      }

      // Carousel container lifts in
      reveal(
        "[data-carousel]",
        { y: 80, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: "power3.out" },
        "top 88%",
      );

      // Cards cascade outward from the active card (own trigger, own tween)
      reveal(
        "[data-card]",
        { y: 60, opacity: 0, scale: 0.92 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.9,
          ease: "back.out(1.4)",
          stagger: { amount: 0.6, from: len > 0 ? len + 1 : 0 },
        },
        "top 80%",
        "[data-carousel]",
      );
    }, section);

    return () => {
      ctx.revert();
      descSplit?.revert();
    };
  }, [len]);

  // ---------- Auto scroll ----------
  // Skips ticks while the tab is hidden (timers/transitions are throttled there),
  // and the index is capped so it can never run off the cloned sets.
  useEffect(() => {
    if (isPaused || len === 0) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      setIsTransitioning(true);
      setCurrentIndex((p) => Math.min(p + 1, len * 4));
    }, AUTO_SCROLL_INTERVAL);
    return () => clearInterval(id);
  }, [isPaused, len]);

  // ---------- Infinite wrap (timer-based, does NOT depend on transitionend) ----------
  // Once the index leaves the middle range, wait for the slide to finish and then
  // silently jump back by whole sets so the same card stays in view.
  useEffect(() => {
    if (len === 0 || !isTransitioning) return;
    if (currentIndex >= len && currentIndex < len * 3) return;

    const id = setTimeout(() => {
      setIsTransitioning(false);
      setCurrentIndex((p) => (((p % len) + len) % len) + len);
    }, DURATION + 30);

    return () => clearTimeout(id);
  }, [currentIndex, isTransitioning, len]);

  // Re-enable transitions after the silent jump has painted
  useEffect(() => {
    if (isTransitioning) return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setIsTransitioning(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [isTransitioning]);

  const handleCardClick = (index: number) => {
    if (index === currentIndex) return;
    setIsTransitioning(true);
    setCurrentIndex(index);
  };

  // ---------- Hover pause (mouse only) ----------
  // Touch devices fire emulated mouseenter on tap without a matching mouseleave,
  // which used to leave isPaused stuck at true and freeze the slider.
  const handlePointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") setIsPaused(true);
  };
  const handlePointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") setIsPaused(false);
  };

  // ---------- Touch ----------
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    setIsPaused(false);
    if (touchStartXRef.current === null) return;
    const diff = touchStartXRef.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      setIsTransitioning(true);
      setCurrentIndex((p) => p + (diff > 0 ? 1 : -1));
    }
    touchStartXRef.current = null;
  };

  const handleTouchCancel = () => {
    setIsPaused(false);
    touchStartXRef.current = null;
  };

  // Every card before the active one is "inactive width", so the centre of the
  // active card sits at: index * (w + gap) + aw / 2
  const { viewport, w, h, aw, ah, gap } = sizes;
  const trackX =
    len > 0 ? viewport / 2 - (currentIndex * (w + gap) + aw / 2) : 0;

  return (
    <section
      ref={sectionRef}
      className="relative isolate w-full select-none overflow-hidden bg-[#F5F0E7] py-16 sm:py-20 lg:py-24"
    >
      {/* ============ TOP ROW (stage matches 1440 x 620 design frame) ============ */}
      <div
        className="relative mx-auto flex w-full max-w-[1440px] flex-col items-center gap-8 px-6 lg:block lg:aspect-[1440/620] lg:gap-0 lg:px-0"
        style={{ containerType: "inline-size" }}
      >
        {/* Leopard: left 509px, 622 x 585 in the design.
            Outer wrapper = scroll entrance, inner wrapper = idle float
            (kept separate so both can animate `y` without conflicting). */}
        <div
          data-leopard-in
          className="relative order-1 h-72 w-60 shrink-0 sm:h-96 sm:w-72 lg:absolute lg:left-[35.35%] lg:top-0 lg:h-[94.35%] lg:w-[43.2%]"
        >
          <div data-mascot-float className="relative h-full w-full">
            <Image
              src={
                header?.mascot?.src ??
                "/channel-partners/why-partner/leopard.png"
              }
              alt={header?.mascot?.alt ?? "Why partner with us leopard mascot"}
              fill
              sizes="(max-width: 1024px) 288px, 622px"
              className="object-contain object-bottom"
              priority
              quality={100}
            />
          </div>
        </div>

        {/* Title: starts x=79, bottom aligned just below the leopard frame */}
        <div className="order-2 flex flex-col items-center text-center lg:absolute lg:bottom-[2.6%] lg:left-[5.5%] lg:z-10 lg:items-start lg:text-left">
          <span
            data-title-line
            className="font-ramillas text-3xl sm:text-4xl md:text-[44px] leading-normal lg:leading-15.5 font-light uppercase text-primary"
          >
            {header?.title?.line1 ?? "WHY"}
          </span>
          <span
            data-title-line
            className="mt-1 select-none font-altesse text-6xl text-primary sm:text-7xl md:text-8xl lg:ml-[3.4cqw] lg:mt-[0.4cqw] lg:text-[116px] lg:leading-15.5 leading-none tracking-[-1px]"
          >
            {header?.title?.cursive ?? "Partner"}
          </span>
          <span
            data-title-line
            className="mt-1 whitespace-nowrap font-ramillas uppercase text-primary text-3xl sm:text-4xl md:text-[44px] leading-normal lg:leading-15.5 font-light lg:ml-[18.5cqw] lg:mt-[0.8cqw] lg:pt-2"
          >
            {header?.title?.line2 ?? "WITH US"}
          </span>
        </div>

        {/* Description: starts x=996, ~350px wide, overlaps the leopard frame like the design */}
        <p
          data-desc
          className="order-3 text-center font-jost text-[14px] font-normal leading-5 tracking-[0.3px] text-[#252824] sm:max-w-[358px] lg:absolute lg:bottom-[2.1%] lg:left-[69.2%] lg:z-10 lg:w-[24.5%] lg:max-w-none lg:text-left lg:text-[13px]"
        >
          {header?.description ??
            "Partner with us to unlock rewarding opportunities backed by trust, transparency, and a legacy of excellence. Benefit from quality developments, dedicated support, and a collaborative approach that drives mutual growth."}
        </p>
      </div>

      {/* ============ CAROUSEL ============ */}
      <div className="app-container">
        <div
          ref={outerRef}
          className="flex w-full justify-center mt-10 lg:mt-20"
        >
          <div
            data-carousel
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchCancel}
            className="relative overflow-hidden py-4"
            style={{ width: viewport }}
          >
            <div
              className="flex w-max items-center"
              style={{
                gap,
                height: ah,
                transform: `translate3d(${trackX}px, 0, 0)`,
                transition: isTransitioning
                  ? `transform ${DURATION}ms ${EASE}`
                  : "none",
              }}
            >
              {clonedItems.map((item, index) => {
                const isActive = index === currentIndex;
                return (
                  <PartnerCard
                    key={`${item.id}-${index}`}
                    item={item}
                    isActive={isActive}
                    width={isActive ? aw : w}
                    height={isActive ? ah : h}
                    baseWidth={w}
                    activeWidth={aw}
                    animate={isTransitioning}
                    onClick={() => handleCardClick(index)}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
