"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export interface CareerCardItem {
  tag: string;
  title: string;
  description: string;
}

export interface CareerOverviewData {
  headline: {
    line1: string;
    line2: string;
    highlight: string;
  };
  cards: {
    card1: CareerCardItem;
    card2: CareerCardItem;
    card3: CareerCardItem;
    card4: CareerCardItem;
  };
  videoSrc: string;
}

interface CareerOverviewProps {
  data: CareerOverviewData;
}


/* ---------- helpers ---------- */

// Time (0–1) at which an ease reaches progress p. Lets each diamond pop
// exactly when the divider line passes it, whatever ease the line uses.
function timeAtProgress(ease: gsap.EaseFunction, p: number) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (ease(mid) < p) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function Card({ item }: { item: CareerCardItem }) {
  return (
    <div
      data-card
      className="relative w-1/2 lg:w-[20.5%] p-4 sm:p-8 lg:p-10 xl:p-12 flex flex-col justify-start"
    >
      <span
        data-anim
        data-tag
        className="font-jost text-[11px] sm:text-[13px] font-medium tracking-[2px] text-secondary uppercase"
      >
        {item.tag}
      </span>
      <div className="mt-5 sm:mt-8 space-y-2.5 sm:space-y-3">
        {/* overflow-hidden = the mask the title rises out of */}
        <h3 className="font-ramillas text-lg sm:text-xl font-normal text-[#252824] uppercase overflow-hidden">
          <span data-anim data-title className="block">
            {item.title}
          </span>
        </h3>
        <p
          data-anim
          data-desc
          className="font-jost text-xs lg:text-[13px] text-[#252824] leading-5.5 font-light"
        >
          {item.description}
        </p>
      </div>
    </div>
  );
}

// Divider row is desktop-only, so diamonds need no per-item mobile flag.
const DIAMOND_POSITIONS = [9, 29.5, 50, 70.5];

/* ---------- component ---------- */

export default function CareerOverview({
  data,
}: CareerOverviewProps) {
  const { headline, cards, videoSrc } = data;
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    // Everything below only runs when the visitor hasn't asked for reduced
    // motion. Otherwise the content is simply shown (see the motion-safe
    // class on <section>).
    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const q = gsap.utils;

        // Un-hide everything (it's hidden by CSS to avoid a flash before JS),
        // then set explicit starting poses.
        gsap.set("[data-anim]", { visibility: "visible" });

        const vlinesTop = q.toArray<HTMLElement>("[data-vline='top']");
        const vlinesBottom = q.toArray<HTMLElement>("[data-vline='bottom']");
        const divider = root.current!.querySelector("[data-divider]");
        const diamonds = q.toArray<HTMLElement>("[data-diamond]");
        const rises = q.toArray<HTMLElement>("[data-rise]");
        const ordinary = root.current!.querySelector("[data-ordinary]");
        const horse = root.current!.querySelector("[data-horse]");
        const videoFrame = root.current!.querySelector("[data-video-frame]");
        const video = root.current!.querySelector("[data-video]");
        const topCards = q.toArray<HTMLElement>("[data-row='top'] [data-card]");
        const bottomCards = q.toArray<HTMLElement>(
          "[data-row='bottom'] [data-card]",
        );

        gsap.set(vlinesTop, { scaleY: 0, transformOrigin: "top center" });
        gsap.set(vlinesBottom, { scaleY: 0, transformOrigin: "top center" });
        gsap.set(divider, { scaleX: 0, transformOrigin: "left center" });
        gsap.set(diamonds, { scale: 0, rotation: 45 });
        gsap.set(rises, { yPercent: 115 });
        // Generous negative insets so the script's swash and the "y" descender
        // are never clipped while the wipe is in progress.
        gsap.set(ordinary, {
          clipPath: "inset(-30% 100% -50% -10%)",
          x: -28,
        });
        gsap.set(horse, {
          autoAlpha: 0,
          y: 70,
          rotation: 5,
          transformOrigin: "50% 100%",
        });
        gsap.set(videoFrame, { autoAlpha: 0 });
        gsap.set(video, { scale: 1.3 });

        const allCards = [...topCards, ...bottomCards];
        allCards.forEach((card) => {
          gsap.set(card.querySelector("[data-tag]"), { autoAlpha: 0, y: 10 });
          gsap.set(card.querySelector("[data-title]"), { yPercent: 115 });
          gsap.set(card.querySelector("[data-desc]"), { autoAlpha: 0, y: 16 });
        });

        const revealCard = (
          tl: gsap.core.Timeline,
          card: HTMLElement,
          at: number | string,
        ) => {
          tl.to(
            card.querySelector("[data-tag]"),
            { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out" },
            at,
          )
            .to(
              card.querySelector("[data-title]"),
              { yPercent: 0, duration: 1, ease: "power4.out" },
              `>-0.5`,
            )
            .to(
              card.querySelector("[data-desc]"),
              { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out" },
              `>-0.65`,
            );
        };

        /* ---- TOP ROW: the one orchestrated moment ---- */
        const top = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top 70%",
            toggleActions: "play none none reverse",
          },
        });

        // 1. Grid structure draws itself: verticals, then the divider
        top.to(
          vlinesTop,
          { scaleY: 1, duration: 1.3, ease: "expo.inOut", stagger: 0.12 },
          0,
        );

        const DIVIDER_AT = 0.35;
        const DIVIDER_DUR = 1.7;
        const DIVIDER_EASE = "expo.inOut";
        top.to(
          divider,
          { scaleX: 1, duration: DIVIDER_DUR, ease: DIVIDER_EASE },
          DIVIDER_AT,
        );

        // 2. Each diamond pops just as the line reaches it
        const easeFn = gsap.parseEase(DIVIDER_EASE);
        diamonds.forEach((d) => {
          const p = parseFloat(d.dataset.at!) / 100;
          top.to(
            d,
            { scale: 1, duration: 0.7, ease: "back.out(3)" },
            DIVIDER_AT + DIVIDER_DUR * timeAtProgress(easeFn, p),
          );
        });

        // 3. Headline: lines rise out of masks, script wipes in, horse arrives
        top.to(
          rises,
          { yPercent: 0, duration: 1.2, ease: "power4.out", stagger: 0.14 },
          0.8,
        );
        top.to(
          ordinary,
          {
            clipPath: "inset(-30% -30% -50% -10%)",
            x: 0,
            duration: 1.5,
            ease: "power2.inOut",
          },
          1.35,
        );
        top.to(
          horse,
          {
            autoAlpha: 1,
            y: 0,
            rotation: 0,
            duration: 1.3,
            ease: "power3.out",
          },
          2.1,
        );

        // 4. Top cards, left to right, under the headline
        topCards.forEach((card, i) => revealCard(top, card, 0.7 + i * 0.22));

        /* ---- BOTTOM ROW: quieter, triggers on its own scroll ---- */
        const bottom = gsap.timeline({
          scrollTrigger: {
            trigger: "[data-row='bottom']",
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        });

        bottom.to(
          vlinesBottom,
          { scaleY: 1, duration: 1.2, ease: "expo.inOut", stagger: 0.12 },
          0,
        );
        bottom.to(
          videoFrame,
          { autoAlpha: 1, duration: 1.4, ease: "power2.out" },
          0.1,
        );
        // Video settles from a slow push-in, like a lens pulling focus
        bottom.to(video, { scale: 1, force3D: true, duration: 2.4, ease: "power3.out" }, 0.1);
        bottomCards.forEach((card, i) =>
          revealCard(bottom, card, 0.35 + i * 0.22),
        );
      },
      root,
    ); // 3rd arg scopes string selectors to this section

    // Reverts every tween, timeline and ScrollTrigger created above
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      // Pre-hide animated elements only when motion is allowed, so there's no
      // flash before GSAP takes over. Reduced-motion users just see the content.
      className="relative w-full bg-[#F5F0E7] text-[#252824] overflow-hidden motion-safe:**:data-anim:invisible"
    >
      {/* ================= TOP HALF (ROW 1) ================= */}
      <div
        data-row="top"
        className="relative w-full flex flex-row flex-wrap lg:flex-nowrap min-h-[360px] lg:min-h-[440px]"
      >
        {/* Vertical rules (drawn by GSAP instead of CSS borders) */}
        {[9, 29.5, 50].map((left) => (
          <span
            key={left}
            data-anim
            data-vline="top"
            aria-hidden="true"
            className="hidden lg:block absolute top-0 bottom-0 w-px bg-primary/30"
            style={{ left: `${left}%` }}
          />
        ))}

        {/* Left margin spacer */}
        <div className="hidden lg:block lg:w-[9%] h-full" />

        <Card item={cards.card1} />
        <Card item={cards.card2} />

        {/* HEADLINE (spans the right half) */}
        <div className="relative w-full lg:w-[50%] pt-10 pb-20 px-6 sm:pt-12 sm:pb-24 sm:px-8 md:pt-12 md:pb-24 md:px-12 lg:p-12 xl:p-16 flex order-first lg:order-none items-center justify-center">
          <div className="relative w-full max-w-lg mx-auto flex flex-col justify-center">
            {/* Line 1 */}
            <h2 className="font-ramillas text-3xl sm:text-4xl md:text-[44px] font-normal text-[#252824] uppercase">
              <span className="block overflow-hidden py-[0.1em] my-[-0.1em]">
                <span data-anim data-rise className="block">
                  {headline.line1}
                </span>
              </span>
            </h2>

            {/* Line 2 (aligned right) */}
            <div className="flex justify-end mt-2 sm:mt-3 mr-[40%]">
              <span className="inline-block overflow-hidden py-[0.1em] my-[-0.1em]">
                <span
                  data-anim
                  data-rise
                  className="block font-ramillas text-3xl sm:text-4xl md:text-[44px] font-normal text-[#252824] uppercase"
                >
                  {headline.line2}
                </span>
              </span>
            </div>

            {/* Line 3: script + horse */}
            <div className="w-full text-left -mt-4 sm:-mt-6 md:-mt-8 lg:-mt-10 xl:-mt-12 select-none translate-x-8 sm:translate-x-6 lg:-translate-x-8">
              <div className="relative inline-block">
                <span
                  data-anim
                  data-ordinary
                  className="font-altesse text-6xl sm:text-7xl md:text-8xl lg:text-[7.5rem] xl:text-[136px] text-primary font-normal inline-block"
                >
                  {headline.highlight}
                </span>

                <Image
                  data-anim
                  data-horse
                  src="/career/overview/horse.png"
                  alt="horse image"
                  aria-hidden="true"
                  width={186}
                  height={252}
                  quality={100}
                  className="pointer-events-none absolute bottom-[-82%] left-[82%] sm:bottom-[-68%] sm:left-[84%] md:bottom-[-65%] md:left-[86%] w-[96px] sm:w-[120px] md:w-[140px] lg:w-[160px] xl:w-[186px] h-auto max-w-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= MIDDLE HORIZONTAL DIVIDER ================= */}
      <div className="relative w-full h-px hidden lg:block">
        <div
          data-anim
          data-divider
          className="absolute inset-0 bg-primary/30"
        />
        {DIAMOND_POSITIONS.map((left) => (
          // Outer span positions; inner span is what GSAP scales/rotates.
          <span
            key={left}
            aria-hidden="true"
            className="block absolute top-1/2 w-0 h-0 z-1"
            // +0.5px = centre of the 1px vertical rule drawn at `left%`
            style={{ left: `calc(${left}% + 0.5px)` }}
          >
            <span
              data-anim
              data-diamond
              data-at={left}
              className="absolute top-0 left-0 w-[4.54px] h-[4.54px] -mt-[2.27px] -ml-[2.27px] bg-primary"
            />
          </span>
        ))}
      </div>

      {/* ================= BOTTOM HALF (ROW 2) ================= */}
      <div
        data-row="bottom"
        className="relative w-full flex flex-row flex-wrap lg:flex-nowrap min-h-[360px] lg:min-h-[440px]"
      >
        {[50, 70.5].map((left) => (
          <span
            key={left}
            data-anim
            data-vline="bottom"
            aria-hidden="true"
            className="hidden lg:block absolute top-0 bottom-0 w-px bg-primary/30"
            style={{ left: `${left}%` }}
          />
        ))}

        {/* VIDEO */}
        <div className="relative w-full lg:w-[50%] flex items-center justify-center overflow-hidden p-6 sm:p-8 lg:p-10">
          <div
            data-anim
            data-video-frame
            // Own compositing layer: Safari otherwise repaints the mask over the
            // playing, scaled video on every scroll frame and flickers.
            style={{ transform: "translateZ(0)", WebkitBackfaceVisibility: "hidden", backfaceVisibility: "hidden", isolation: "isolate" }}
            // Mask lives on the frame (not the scaled video) so sub-pixel
            // edges of the transformed video can't leak a 1px line.
            // Mobile uses a single radial mask (no mask-composite, which
            // mobile browsers render inconsistently and leaves edge lines).
            className="relative w-full h-full max-w-lg aspect-video flex items-center justify-center overflow-hidden [-webkit-mask-image:radial-gradient(closest-side,black_55%,transparent_100%)] [mask-image:radial-gradient(closest-side,black_55%,transparent_100%)] lg:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_18%,black_82%,transparent_100%),linear-gradient(to_bottom,transparent_0%,black_18%,black_82%,transparent_100%)] lg:[mask-image:linear-gradient(to_right,transparent_0%,black_18%,black_82%,transparent_100%),linear-gradient(to_bottom,transparent_0%,black_18%,black_82%,transparent_100%)] lg:[-webkit-mask-composite:source-in] lg:[mask-composite:intersect]"
          >
            <video
              data-video
              src={videoSrc}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover select-none pointer-events-none [backface-visibility:hidden] will-change-transform"
            />
            <div className="pointer-events-none absolute -inset-px bg-radial from-transparent via-[#F5F0E7]/25 to-[#F5F0E7]" />
          </div>
        </div>

        <Card item={cards.card3} />
        <Card item={cards.card4} />

        {/* Right margin spacer */}
        <div className="hidden lg:block lg:w-[9%] h-full" />
      </div>
    </section>
  );
}
