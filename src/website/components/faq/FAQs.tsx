"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useCallback,
} from "react";
import Image from "next/image";
import { FAQData, FAQItem } from "@/website/types/FAQ";
import { gsap, registerGSAP } from "@/website/utils/gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SectionBgVdo from "../common/SectionBgVdo";

export interface FAQsProps {
  data: FAQData;
}

const INITIAL_VISIBLE = 6; // Card 1 + first chunk of 5
const CHUNK = 5;

// useLayoutEffect on the client (no flash of un-hidden content), useEffect on the server
const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// -------------------------------------------------------------------------
// Splits a string into words > chars so the headline can rise out of a mask
// -------------------------------------------------------------------------
function SplitChars({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <span aria-hidden="true">
      {words.map((word, wi) => (
        <React.Fragment key={wi}>
          <span className="-my-[0.1em] inline-block overflow-hidden whitespace-nowrap py-[0.1em] align-bottom">
            {word.split("").map((ch, ci) => (
              <span
                key={ci}
                data-char
                className="inline-block will-change-transform"
              >
                {ch}
              </span>
            ))}
          </span>
          {wi < words.length - 1 && " "}
        </React.Fragment>
      ))}
    </span>
  );
}

function SplitWords({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <React.Fragment key={i}>
          <span className="-my-[0.15em] inline-block overflow-hidden py-[0.15em] align-bottom">
            <span data-word className="inline-block will-change-transform">
              {word}
            </span>
          </span>
          {i < words.length - 1 && " "}
        </React.Fragment>
      ))}
    </>
  );
}

const wordsOf = (el: HTMLElement | null) =>
  el ? Array.from(el.querySelectorAll<HTMLElement>("[data-word]")) : [];

export default function FAQs({ data }: FAQsProps) {
  const { header, items = [], media, loadMore } = data;

  const [openId, setOpenId] = useState<number | null>(1);
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_VISIBLE);

  const sectionRef = useRef<HTMLElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorLabelRef = useRef<HTMLSpanElement>(null);
  const ctxRef = useRef<gsap.Context | null>(null);

  const [cursorState, setCursorState] = useState<{
    visible: boolean;
    mode: "open" | "close";
  }>({ visible: false, mode: "open" });

  // ---------------------------------------------------------------------
  // 1. Section context + intro sequence (mascot, headline, description)
  // ---------------------------------------------------------------------
  useIsoLayoutEffect(() => {
    registerGSAP();
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // One orchestrated moment: mascot pops up, headline rises letter by
      // letter out of its mask, then the supporting copy settles in.
      // Plays on enter, reverses when scrolling back above the trigger.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: "[data-header]",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });

      tl.from("[data-mascot]", {
        yPercent: 30,
        opacity: 0,
        rotate: -6,
        transformOrigin: "50% 100%",
        duration: 1.3,
        ease: "back.out(1.5)",
      })
        .from(
          "[data-char]",
          {
            yPercent: 120,
            rotate: 8,
            transformOrigin: "0% 100%",
            duration: 1.1,
            stagger: 0.055,
            ease: "power4.out",
          },
          0.2,
        )
        .from(
          "[data-suffix]",
          { opacity: 0, x: -18, duration: 0.9, ease: "power3.out" },
          0.55,
        )
        .from(
          "[data-desc]",
          { opacity: 0, y: 20, duration: 1, ease: "power3.out" },
          0.7,
        );

      // Idle float for the mascot (separate element so it never fights the intro)
      gsap.to("[data-mascot-float]", {
        y: 0,
        x: window.innerWidth > 992 ? 10 : 20,
        rotation: 0,
        duration: 3.2,
        ease: "sine.inOut",
      });
    }, section);

    ctxRef.current = ctx;

    return () => {
      ctx.revert();
      ctxRef.current = null;
      section
        .querySelectorAll("[data-init]")
        .forEach((el) => el.removeAttribute("data-init"));
    };
  }, []);

  // ---------------------------------------------------------------------
  // 2. Scroll reveals — runs on mount and after every "load more".
  //    Only touches elements that haven't been initialised yet, so existing
  //    cards never replay their animation.
  // ---------------------------------------------------------------------
  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    const ctx = ctxRef.current;
    if (!section || !ctx) return;

    const els = Array.from(
      section.querySelectorAll<HTMLElement>("[data-reveal]:not([data-init])"),
    );
    if (els.length === 0) return;
    els.forEach((el) => el.setAttribute("data-init", ""));

    ctx.add(() => {
      const cards = els.filter((el) => el.dataset.reveal !== "image");
      const images = els.filter((el) => el.dataset.reveal === "image");

      // ---- Cards: wipe down from the top edge, staggered per batch ----
      cards.forEach((el) => {
        if (el.dataset.reveal === "fade") {
          gsap.set(el, { opacity: 0, y: 20 });
        } else {
          // inset(top right bottom left): hide everything from the bottom up,
          // so the visible area grows from the top edge downward
          gsap.set(el, { clipPath: "inset(0% 0% 100% 0%)", y: -30 });
        }
      });

      // ScrollTrigger.batch has no `toggleActions`; onEnter plays and
      // onLeaveBack reverses (the equivalent of "play none none reverse").
      ScrollTrigger.batch(cards, {
        start: "top 90%",
        interval: 0.1,
        batchMax: 4,
        onEnter: (batch) =>
          gsap.to(batch, {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            y: 0,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.1,
            overwrite: true,
            // clear so hover lift / box-shadows are never clipped afterwards
            clearProps: "clipPath,opacity,transform",
          }),
        onLeaveBack: (batch) =>
          gsap.to(batch, {
            clipPath: "inset(0% 0% 100% 0%)",
            opacity: (_i, el) =>
              (el as HTMLElement).dataset.reveal === "fade" ? 0 : 1,
            y: (_i, el) =>
              (el as HTMLElement).dataset.reveal === "fade" ? 20 : -30,
            duration: 0.5,
            ease: "power2.in",
            stagger: { each: 0.06, from: "end" },
            overwrite: true,
          }),
      });

      // ---- Images: curtain reveal + scale settle + scroll parallax ----
      images.forEach((el) => {
        const fromLeft = el.dataset.from === "left";
        const inner = el.querySelector<HTMLElement>("[data-img-inner]");
        const img = el.querySelector<HTMLElement>("img");

        gsap.set(el, {
          clipPath: fromLeft ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)",
          boxShadow: "0px 4px 30px 0px rgba(0,0,0,0)",
        });
        if (img) gsap.set(img, { scale: 1.35 });

        gsap
          .timeline({
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          })
          .to(el, {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.4,
            ease: "expo.inOut",
            clearProps: "clipPath", // keeps the drop shadow un-clipped
          })
          .to(img, { scale: 1, duration: 2.2, ease: "power3.out" }, 0)
          // shadow fades in once the curtain has opened (clip-path would hide it before)
          .to(
            el,
            {
              boxShadow: "0px 4px 30px 0px rgba(0,0,0,0.3)",
              duration: 0.8,
              ease: "power2.out",
            },
            1.4,
          );

        if (inner) {
          gsap.fromTo(
            inner,
            { yPercent: -7 },
            {
              yPercent: 7,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }
      });
    });

    // Layout just grew: recalculate every trigger on the page
    ScrollTrigger.refresh();
  }, [visibleCount]);

  // 3. "Load more" arrow: gentle bob to invite the click
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    // The button only exists while there are more items to load
    const arrow = section.querySelector<HTMLElement>("[data-arrow]");
    if (!arrow) return;

    const tween = gsap.to(arrow, {
      y: 4,
      duration: 0.8,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    });

    return () => {
      tween.kill();
    };
  }, [visibleCount]);

  // ---------------------------------------------------------------------
  // 4. Cursor follower
  // ---------------------------------------------------------------------
  useEffect(() => {
    registerGSAP();
    const section = sectionRef.current;
    const cursor = cursorRef.current;
    if (!section || !cursor) return;

    // GSAP owns the whole transform (centering + scale) so nothing fights it
    gsap.set(cursor, { xPercent: -50, yPercent: -50, scale: 0, opacity: 0 });

    const isFinePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    if (!isFinePointer) return;

    const xTo = gsap.quickTo(cursor, "x", {
      duration: 0.15,
      ease: "power3.out",
    });
    const yTo = gsap.quickTo(cursor, "y", {
      duration: 0.15,
      ease: "power3.out",
    });

    let hasMoved = false;

    const handlePointerMove = (e: PointerEvent) => {
      if (!hasMoved) {
        // snap on first move so the badge doesn't fly in from the corner
        gsap.set(cursor, { x: e.clientX, y: e.clientY });
        hasMoved = true;
      } else {
        xTo(e.clientX);
        yTo(e.clientY);
      }
    };
    const handlePointerLeave = () => {
      hasMoved = false;
      setCursorState((prev) => ({ ...prev, visible: false }));
    };

    section.addEventListener("pointermove", handlePointerMove);
    section.addEventListener("pointerleave", handlePointerLeave);
    return () => {
      section.removeEventListener("pointermove", handlePointerMove);
      section.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, []);

  // Badge pops in with a springy overshoot, shrinks out quickly
  const { visible: cursorVisible, mode: cursorMode } = cursorState;

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;
    gsap.to(cursor, {
      scale: cursorVisible ? 1 : 0,
      opacity: cursorVisible ? 1 : 0,
      duration: cursorVisible ? 0.55 : 0.25,
      ease: cursorVisible ? "back.out(2.4)" : "power2.in",
      overwrite: "auto",
    });
  }, [cursorVisible]);

  // Label flips (OPEN <-> CLOSE) with a little roll
  useEffect(() => {
    const label = cursorLabelRef.current;
    const cursor = cursorRef.current;
    if (!label || !cursor) return;
    gsap.fromTo(
      label,
      { yPercent: 80, opacity: 0, rotateX: -60 },
      {
        yPercent: 0,
        opacity: 1,
        rotateX: 0,
        duration: 0.4,
        ease: "back.out(2)",
      },
    );
  }, [cursorMode]);

  // ---------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------
  const handleCardClick = (id: number) => {
    const wasOpen = openId === id;
    setOpenId(wasOpen ? null : id);
    setCursorState((prev) => ({ ...prev, mode: wasOpen ? "open" : "close" }));
  };

  const handleCardPointerEnter = (id: number) => {
    setCursorState({ visible: true, mode: openId === id ? "close" : "open" });
  };

  const handleCardPointerLeave = () =>
    setCursorState((prev) => ({ ...prev, visible: false }));

  const handleLoadMore = useCallback(() => {
    setVisibleCount((prev) => Math.min(prev + CHUNK, items.length));
  }, [items.length]);

  const visibleItems = items.slice(0, visibleCount);
  const firstCard = visibleItems[0];
  const remainingCards = visibleItems.slice(1);

  const chunks: FAQItem[][] = [];
  for (let i = 0; i < remainingCards.length; i += CHUNK) {
    chunks.push(remainingCards.slice(i, i + CHUNK));
  }

  const hasMore = visibleCount < items.length;

  // Layout math (from the design):
  //  - card width  ≈ 26.7% of the container
  //  - 3 card "columns" sit on the left; Card 1, Card 5 are right-aligned
  //  - Image 1 = remaining space after 2 cards + 2 gaps
  //  - Image 2 = exactly 2 cards + 1 gap
  const layoutVars = {
    "--gap": "clamp(14px, 1.45vw, 24px)",
    "--card-w": "26.7%",
  } as React.CSSProperties;

  // Wrapper that gives every card the same proportions on desktop (≈133 x 160)
  const cardWrap =
    "w-full lg:w-[var(--card-w)] shrink-0 lg:aspect-[340/412] faq-card-item";

  const renderCard = (item: FAQItem, index: number) => (
    <FAQCard
      item={item}
      index={index}
      isOpen={openId === item.id}
      onClick={() => handleCardClick(item.id)}
      onPointerEnter={() => handleCardPointerEnter(item.id)}
      onPointerLeave={handleCardPointerLeave}
    />
  );

  return (
    <section
      ref={sectionRef}
      style={layoutVars}
      className="relative isolate w-full select-none overflow-hidden bg-[#F5F0E7] py-16 lg:py-24"
    >
      <div
        aria-hidden
        className="absolute top-80 opacity-16 left-[-5%] pointer-events-none"
      >
        <SectionBgVdo videoClassName="-rotate-28" />
      </div>
      <div
        aria-hidden
        className="absolute bottom-0 opacity-16 right-[-5%] pointer-events-none"
      >
        <SectionBgVdo videoClassName="-rotate-150" />
      </div>
      {/* Cursor badge */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-50 hidden h-14 w-14 items-center justify-center rounded-full opacity-0 transition-colors duration-300 font-bold lg:flex ${
          cursorState.mode === "close"
            ? "bg-[#FFB537] text-primary"
            : "bg-primary text-white"
        }`}
        style={{ perspective: 200 }}
      >
        <span
          ref={cursorLabelRef}
          className="inline-block font-jost text-[10px] uppercase tracking-[0.2em]"
        >
          {cursorState.mode === "close" ? "CLOSE" : "OPEN"}
        </span>
      </div>

      <div className="app-container">
        <div className="flex w-full flex-col gap-[var(--gap)]">
          {/* ===================== ROW 1: Header + Card 1 ===================== */}
          <div
            data-header
            className="flex w-full flex-col items-stretch gap-[var(--gap)] lg:flex-row"
          >
            <div className="flex flex-1 items-start pb-2 lg:pb-6">
              <div className="relative flex w-full flex-row flex-wrap items-end justify-center gap-x-0 gap-y-2 sm:w-auto sm:flex-nowrap sm:justify-start sm:gap-6 md:gap-8 lg:gap-0">
                {/* Mascot */}
                <div
                  data-mascot
                  className="pointer-events-none relative z-10 h-40 w-28 shrink-0 sm:h-56 sm:w-36 lg:h-[300px] lg:w-48 xl:h-[340px] xl:w-56 md:translate-x-15 -translate-y-4 lg:translate-0"
                >
                  <div data-mascot-float className="relative h-full w-full">
                    <Image
                      src={header.mascot.src}
                      alt={header.mascot.alt || "FAQ Mascot"}
                      fill
                      quality={100}
                      sizes="(max-width: 640px) 120px, (max-width: 1024px) 150px, 190px"
                      className="object-contain object-bottom"
                    />
                  </div>
                </div>

                {/* Title + description
      Below sm this wrapper is `contents`, so the title sits beside the mascot
      and the description wraps onto its own full-width line. */}
                <div className="relative z-0 contents flex-col sm:flex lg:-ml-[clamp(40px,4.5vw,90px)] lg:flex-row lg:items-end lg:gap-[clamp(16px,2vw,40px)]">
                  {/* Title floats at arm height, tucked behind the mascot */}
                  <div className="relative z-0 -ml-6 mb-16 flex items-baseline sm:ml-0 sm:mb-4 lg:mb-[clamp(90px,8vw,130px)]">
                    <h2
                      aria-label={header.title.main}
                      className="font-ramillas text-6xl md:text-[84px] font-normal text-primary sm:text-7xl xl:text-8xl"
                    >
                      <SplitChars text={header.title.main} />
                    </h2>
                    <span
                      data-suffix
                      className="font-ramillas text-3xl font-light text-primary sm:text-4xl lg:text-5xl"
                    >
                      {header.title.suffix}
                    </span>
                  </div>
                  <p
                    data-desc
                    className="basis-full font-jost text-[13px] lg:max-w-[309px] font-light leading-5 text-[#252824] sm:basis-auto sm:text-[13px] tracking-[0.3px] pb-4.5"
                  >
                    {header.description}
                  </p>
                </div>
              </div>
            </div>

            {firstCard && (
              <div data-reveal="card" className={cardWrap}>
                {renderCard(firstCard, 1)}
              </div>
            )}
          </div>

          {/* ===================== CHUNKS (5 cards + 2 images) ===================== */}
          {chunks.map((chunk, chunkIdx) => {
            const [card0, card1, card2, card3, card4] = chunk;
            const isLastChunk = chunkIdx === chunks.length - 1;
            const base = chunkIdx * CHUNK;

            return (
              <React.Fragment key={`chunk-${chunkIdx}`}>
                {/* ROW A: Card 2 | Card 3 | Image 1 (to right edge) */}
                <div className="flex w-full flex-col items-stretch gap-[var(--gap)] sm:grid sm:grid-cols-2 lg:flex lg:flex-row">
                  {card0 && (
                    <div data-reveal="card" className={cardWrap}>
                      {renderCard(card0, base + 2)}
                    </div>
                  )}
                  {card1 && (
                    <div data-reveal="card" className={cardWrap}>
                      {renderCard(card1, base + 3)}
                    </div>
                  )}

                  <div
                    data-reveal="image"
                    data-from="right"
                    className="relative min-h-[260px] w-full overflow-hidden shadow-[0px_4px_30px_0px_#0000004D] sm:col-span-2 sm:min-h-[320px] lg:col-span-1 lg:min-h-0 lg:flex-1"
                  >
                    {/* inner layer is taller than the frame so it can drift (parallax) */}
                    <div
                      data-img-inner
                      className="absolute inset-x-0 -top-[10%] h-[120%]"
                    >
                      <Image
                        src={media.image1.src}
                        alt={media.image1.alt || "FAQ Interior view"}
                        fill
                        sizes="(max-width: 1024px) 100vw, 45vw"
                        className="object-cover object-center"
                      />
                    </div>
                  </div>
                </div>

                {/* ROW B: [empty col 1] | Card 4 (col 2) | ...space... | Card 5 (right) */}
                <div className="flex w-full flex-col items-stretch gap-[var(--gap)] sm:grid sm:grid-cols-2 lg:flex lg:flex-row">
                  <div
                    className="pointer-events-none hidden shrink-0 lg:block lg:w-[var(--card-w)]"
                    aria-hidden="true"
                  />
                  {card2 && (
                    <div data-reveal="card" className={cardWrap}>
                      {renderCard(card2, base + 4)}
                    </div>
                  )}

                  <div
                    className="pointer-events-none hidden lg:block lg:flex-1"
                    aria-hidden="true"
                  />

                  {card3 && (
                    <div data-reveal="card" className={cardWrap}>
                      {renderCard(card3, base + 5)}
                    </div>
                  )}
                </div>

                {/* ROW C: Image 2 (2 cards + gap) | Card 6 (col 3) | Load more */}
                <div className="flex w-full flex-col items-stretch gap-[var(--gap)] sm:grid sm:grid-cols-2 lg:flex lg:flex-row">
                  <div
                    data-reveal="image"
                    data-from="left"
                    className={`relative min-h-[260px] w-full shrink-0 overflow-hidden shadow-[0px_4px_30px_0px_#0000004D] lg:min-h-0 lg:w-[calc(var(--card-w)_*_2_+_var(--gap))] ${
                      card4 ? "" : "sm:col-span-2 lg:col-span-1"
                    }`}
                  >
                    <div
                      data-img-inner
                      className="absolute inset-x-0 -top-[10%] h-[120%]"
                    >
                      <Image
                        src={media.image2.src}
                        alt={media.image2.alt || "FAQ Architecture view"}
                        fill
                        sizes="(max-width: 1024px) 100vw, 55vw"
                        className="object-cover object-center"
                      />
                    </div>
                  </div>

                  {card4 ? (
                    <div data-reveal="card" className={cardWrap}>
                      {renderCard(card4, base + 6)}
                    </div>
                  ) : (
                    // keep the row height if the last chunk has no card 6
                    <div
                      className="hidden shrink-0 lg:block lg:w-[var(--card-w)] lg:aspect-[133/160]"
                      aria-hidden="true"
                    />
                  )}

                  <div className="flex w-full items-end justify-end pb-1 sm:col-span-2 lg:col-span-1 lg:flex-1">
                    {isLastChunk && hasMore && loadMore && (
                      <div data-reveal="fade">
                        <button
                          type="button"
                          onClick={handleLoadMore}
                          className="group inline-flex cursor-pointer items-center gap-2 px-1 py-2 font-jost text-[10px] font-medium uppercase tracking-[0.2em] text-primary transition-colors duration-300 hover:text-secondary focus:outline-none sm:text-xs"
                        >
                          <span>{loadMore.label}</span>
                          <span data-arrow className="inline-flex">
                            <Image
                              src={loadMore.icon}
                              alt="Arrow down"
                              width={8}
                              height={12}
                              className="h-3 w-2"
                            />
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// =========================================================================
// FAQ CARD
// Open: a dark fill expands from the click point (clip-path circle driven by
// the --r CSS variable), the answer unfolds, words rise out of a mask, glows
// bloom and drift. Close reverses it, collapsing back to the click point.
// Every tween uses overwrite:"auto" so rapid clicking stays smooth.
// =========================================================================
interface FAQCardProps {
  item: FAQItem;
  index: number;
  isOpen: boolean;
  onClick: () => void;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
}

const DEFAULT_ORIGIN: [number, number] = [92, 12]; // roughly where the arrow sits

function FAQCard({
  item,
  index,
  isOpen,
  onClick,
  onPointerEnter,
  onPointerLeave,
}: FAQCardProps) {
  const displayNumber = item.number || `${index}.`;

  const cardRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const answerTextRef = useRef<HTMLParagraphElement>(null);
  const glowARef = useRef<HTMLDivElement>(null);
  const glowBRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLDivElement>(null);
  const originRef = useRef<[number, number]>(DEFAULT_ORIGIN);

  // Paint the correct resting state before the first frame
  useIsoLayoutEffect(() => {
    const [ox, oy] = originRef.current;
    fillRef.current?.style.setProperty("--ox", `${ox}%`);
    fillRef.current?.style.setProperty("--oy", `${oy}%`);
    gsap.set(fillRef.current, { "--r": isOpen ? 150 : 0 });
    gsap.set(answerRef.current, { height: isOpen ? "auto" : 0 });
    gsap.set(wordsOf(answerTextRef.current), { yPercent: isOpen ? 0 : 110 });
    gsap.set(glowARef.current, {
      opacity: isOpen ? 1 : 0,
      scale: isOpen ? 1 : 0.5,
      rotation: -32,
    });
    gsap.set(glowBRef.current, {
      opacity: isOpen ? 1 : 0,
      scale: isOpen ? 1 : 0.7,
    });
    gsap.set(arrowRef.current, { rotation: isOpen ? 90 : 0 });
  }, []);

  // Animate every open/close change
  useEffect(() => {
    const reduce = prefersReducedMotion();
    const d = (v: number) => (reduce ? 0 : v);
    const fill = fillRef.current;
    const words = wordsOf(answerTextRef.current);

    // Move the circle's centre to the latest click, but only while the fill
    // is fully closed or fully covering (so it never visibly jumps mid-way)
    if (fill) {
      const r = parseFloat(String(gsap.getProperty(fill, "--r"))) || 0;
      if (r < 1 || r >= 141) {
        fill.style.setProperty("--ox", `${originRef.current[0]}%`);
        fill.style.setProperty("--oy", `${originRef.current[1]}%`);
      }
    }

    if (isOpen) {
      gsap.to(fill, {
        "--r": 150,
        duration: d(1),
        ease: "expo.out",
        overwrite: "auto",
      });
      gsap.to(answerRef.current, {
        height: "auto",
        duration: d(0.9),
        ease: "expo.out",
        overwrite: "auto",
      });
      gsap.to(words, {
        yPercent: 0,
        duration: d(0.9),
        ease: "power4.out",
        stagger: { amount: d(0.4) },
        delay: d(0.18),
        overwrite: "auto",
      });
      gsap.to(glowARef.current, {
        opacity: 1,
        scale: 1,
        duration: d(1.4),
        delay: d(0.1),
        ease: "power2.out",
        overwrite: "auto",
      });
      gsap.to(glowBRef.current, {
        opacity: 1,
        scale: 1,
        duration: d(1.4),
        delay: d(0.2),
        ease: "power2.out",
        overwrite: "auto",
      });
      gsap.to(arrowRef.current, {
        rotation: 90,
        x: 0,
        duration: d(0.9),
        ease: "power4.out",
        overwrite: "auto",
      });
    } else {
      gsap.to(words, {
        yPercent: 110,
        duration: d(0.35),
        ease: "power3.in",
        stagger: { amount: d(0.12), from: "end" },
        overwrite: "auto",
      });
      gsap.to(answerRef.current, {
        height: 0,
        duration: d(0.7),
        delay: d(0.08),
        ease: "power3.inOut",
        overwrite: "auto",
      });
      gsap.to(fill, {
        "--r": 0,
        duration: d(0.8),
        delay: d(0.05),
        ease: "power3.inOut",
        overwrite: "auto",
      });
      gsap.to([glowARef.current, glowBRef.current], {
        opacity: 0,
        scale: 0.6,
        duration: d(0.5),
        ease: "power2.out",
        overwrite: "auto",
      });
      gsap.to(arrowRef.current, {
        rotation: 0,
        duration: d(0.7),
        ease: "power4.out",
        overwrite: "auto",
      });
    }
  }, [isOpen]);

  // Clean up on unmount
  useEffect(() => {
    const targets = [
      cardRef.current,
      fillRef.current,
      answerRef.current,
      glowARef.current,
      glowBRef.current,
      arrowRef.current,
      ...wordsOf(answerTextRef.current),
    ].filter(Boolean) as Element[];
    return () => {
      gsap.killTweensOf(targets);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clamp = (v: number) => Math.min(100, Math.max(0, v));
    originRef.current = [
      clamp(((e.clientX - rect.left) / rect.width) * 100),
      clamp(((e.clientY - rect.top) / rect.height) * 100),
    ];
  };

  const handleEnter = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") {
      gsap.to(cardRef.current, {
        y: -4,
        duration: 0.5,
        ease: "power3.out",
        overwrite: "auto",
      });
      if (!isOpen) {
        gsap.to(arrowRef.current, {
          x: 5,
          duration: 0.4,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    }
    onPointerEnter();
  };

  const handleLeave = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") {
      gsap.to(cardRef.current, {
        y: 0,
        duration: 0.6,
        ease: "power3.out",
        overwrite: "auto",
      });
      gsap.to(arrowRef.current, {
        x: 0,
        duration: 0.5,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
    onPointerLeave();
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onPointerDown={handlePointerDown}
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          originRef.current = DEFAULT_ORIGIN;
          onClick();
        }
      }}
      aria-expanded={isOpen}
      className={`group relative flex h-full min-h-[320px] w-full cursor-pointer select-none flex-col justify-between overflow-hidden border p-6 transition-[color,border-color] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] lg:min-h-0 lg:p-[8%] ${
        isOpen
          ? "border-primary text-white"
          : "border-[#9D9D9D] text-primary hover:border-primary/35"
      }`}
    >
      {/* Fill: expands from the click point via clip-path circle */}
      <div
        ref={fillRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-primary"
        style={{
          clipPath:
            "circle(calc(var(--r, 0) * 1%) at var(--ox, 92%) var(--oy, 12%))",
        }}
      />

      {/* Glows: radial gradients instead of blur filters (far cheaper to animate) */}
      <div
        ref={glowARef}
        aria-hidden="true"
        className="pointer-events-none absolute opacity-0 will-change-transform"
        style={{
          // Figma Ellipse 1: 52×142, top -107, left 296 (of 340 frame), rot -31.79°, blur 200
          width: "15.3%",
          maxWidth: "60px",
          aspectRatio: "52 / 142",
          top: "-107px",
          left: "87%",
          borderRadius: "50%",
          background: "#FFB537",
          filter: "blur(50px)",
        }}
      />
      <div
        ref={glowBRef}
        aria-hidden="true"
        className="pointer-events-none absolute opacity-0 will-change-transform"
        style={{
          // Figma Ellipse 2: 340×28 (rotated), centered on bottom edge, blur 140
          width: "100%",
          height: "28px",
          bottom: "-14px",
          left: "0",
          borderRadius: "50%",
          background: "#FFB537",
          filter: "blur(35px)",
        }}
      />

      {/* Top row: number + arrow */}
      <div className="relative z-10 flex w-full items-center justify-between">
        <span className="font-ramillas text-3xl font-extralight sm:text-4xl md:text-5xl lg:text-[64px]">
          {displayNumber}
        </span>

        <div ref={arrowRef} className="flex items-center">
          <svg
            width="19"
            height="12"
            viewBox="0 0 19 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="h-[10px] w-[16px] sm:h-3 sm:w-[19px]"
          >
            <path
              d="M0 6C0 5.82321 0.0714874 5.65367 0.198736 5.52866C0.325985 5.40366 0.498571 5.33343 0.678528 5.33343H16.6823L12.4116 1.13935C12.3485 1.07737 12.2985 1.0038 12.2644 0.922824C12.2302 0.84185 12.2126 0.755061 12.2126 0.667415C12.2126 0.579769 12.2302 0.492981 12.2644 0.412006C12.2985 0.331032 12.3485 0.257456 12.4116 0.195481C12.4747 0.133506 12.5496 0.0843448 12.632 0.050804C12.7145 0.0172633 12.8028 0 12.892 0C12.9813 0 13.0696 0.0172633 13.152 0.050804C13.2345 0.0843448 13.3093 0.133506 13.3724 0.195481L18.8007 5.52807C18.8638 5.58998 18.914 5.66354 18.9482 5.74452C18.9824 5.82551 19 5.91232 19 6C19 6.08768 18.9824 6.17449 18.9482 6.25548C18.914 6.33646 18.8638 6.41002 18.8007 6.47193L13.3724 11.8045C13.3093 11.8665 13.2345 11.9157 13.152 11.9492C13.0696 11.9827 12.9813 12 12.892 12C12.8028 12 12.7145 11.9827 12.632 11.9492C12.5496 11.9157 12.4747 11.8665 12.4116 11.8045C12.3485 11.7425 12.2985 11.669 12.2644 11.588C12.2302 11.507 12.2126 11.4202 12.2126 11.3326C12.2126 11.2449 12.2302 11.1582 12.2644 11.0772C12.2985 10.9962 12.3485 10.9226 12.4116 10.8607L16.6823 6.66657H0.678528C0.498571 6.66657 0.325985 6.59635 0.198736 6.47134C0.0714874 6.34633 0 6.17679 0 6Z"
              fill="currentColor"
              fillRule="evenodd"
              clipRule="evenodd"
            />
          </svg>
        </div>
      </div>

      {/* Bottom: question + answer */}
      <div className="relative z-10 flex w-full flex-col justify-end">
        <h3
          className={`font-ramillas text-base font-light transition-colors duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:text-lg lg:text-[20px] ${
            isOpen ? "text-[#F9F4EE]" : "text-primary"
          }`}
        >
          {item.question}
        </h3>

        <div
          ref={answerRef}
          aria-hidden={!isOpen}
          className="h-0 overflow-hidden"
        >
          <p
            ref={answerTextRef}
            className="pt-3 lg:pt-9 font-jost text-[13px] font-light leading-5 tracking-[0.3px] text-[#F9F4EE]"
          >
            <SplitWords text={item.answer} />
          </p>
        </div>
      </div>
    </div>
  );
}
