"use client";

import React, {
  useState,
  useRef,
  useCallback,
  useLayoutEffect,
  useEffect,
} from "react";
import Image from "next/image";
import { useLenis } from "lenis/react";
import { gsap, ScrollTrigger, registerGSAP } from "@/website/utils/gsap";
import { NewsSectionData } from "@/website/types/MediaCenter";

interface NewsProps {
  data: NewsSectionData;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const CLIP_HIDDEN = "inset(0% 0% 100% 0%)";
const CLIP_VISIBLE = "inset(0% 0% 0% 0%)";
// Animals "stand up" out of the rule they sit on (reveals bottom → top)
const CLIP_RISE_HIDDEN = "inset(100% 0% 0% 0%)";

// Every ScrollTrigger in this file uses this, so scrolling back up
// reverses the entrance and scrolling down again replays it.
const TOGGLE = "play none none reverse";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- text splitting (no SplitText dependency) ---------- */

// Masthead: each letter rises out of a per-word mask.
function SplitChars({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, wi) => (
        <React.Fragment key={wi}>
          <span
            aria-hidden="true"
            className="inline-block overflow-hidden align-bottom whitespace-nowrap"
          >
            {Array.from(word).map((ch, ci) => (
              <span
                key={ci}
                className="news-char inline-block will-change-transform"
              >
                {ch}
              </span>
            ))}
          </span>
          {wi < words.length - 1 && " "}
        </React.Fragment>
      ))}
    </>
  );
}

// Lead headline: each word rises out of its own mask.
function SplitWords({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, wi) => (
        <React.Fragment key={wi}>
          <span className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
            <span className="lead-story-word inline-block will-change-transform">
              {word}
            </span>
          </span>
          {wi < words.length - 1 && " "}
        </React.Fragment>
      ))}
    </>
  );
}

export default function News({ data }: NewsProps) {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedFilter, setSelectedFilter] = useState<string>("LATEST NEWS");
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
  const [isFilterMounted, setIsFilterMounted] = useState<boolean>(false);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);

  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const leadStoryRef = useRef<HTMLElement>(null);
  const gridDividerRef = useRef<HTMLDivElement>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const paginationRef = useRef<HTMLElement>(null);
  const filterContainerRef = useRef<HTMLDivElement>(null);
  const filterMenuRef = useRef<HTMLDivElement>(null);

  const isFilterClosingRef = useRef<boolean>(false);

  const isAnimatingRef = useRef<boolean>(false);
  // Tracks the last page/filter we animated for. Safe against Strict Mode double effects.
  const prevKeyRef = useRef<string>(`${currentPage}|${selectedFilter}`);
  const prevFilterRef = useRef<string>(selectedFilter);
  // +1 = going to a later page, -1 = earlier page, 0 = filter change
  const directionRef = useRef<number>(0);

  // The grid's scroll-triggered entrance targets the *current* cards. After a
  // page/filter change those are new DOM nodes, so we rebuild it (see below).
  const gridScrollTlRef = useRef<gsap.core.Timeline | null>(null);
  const buildGridScrollRef = useRef<((completed: boolean) => void) | null>(
    null,
  );

  const lenis = useLenis();

  // Smooth scroll to news grid top position using Lenis & GSAP
  const scrollToGridTop = useCallback(() => {
    const target = gridDividerRef.current;
    if (!target) return;

    const lenisInstance = window.lenisInstance || lenis;
    if (lenisInstance) {
      lenisInstance.scrollTo(target, {
        offset: -70,
        duration: 1.1,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
    } else {
      gsap.to(window, {
        scrollTo: { y: target, offsetY: 70, autoKill: true },
        duration: 1,
        ease: "power2.out",
      });
    }
  }, [lenis]);

  const header = data.header ?? {};
  const leadStory = data.leadStory;
  const articles = data.articles ?? [];
  const itemsPerPage = data.itemsPerPage ?? 3;

  const filterOptions = header.filterOptions ?? [];
  const masthead = header.newspaperTitle ?? "";

  // Filter articles based on selected category (if not "LATEST NEWS" or "ALL")
  const filteredArticles =
    selectedFilter === "LATEST NEWS" || selectedFilter === "ALL"
      ? articles
      : articles.filter(
          (article) =>
            article.category?.toLowerCase() === selectedFilter.toLowerCase(),
        );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredArticles.length / itemsPerPage),
  );
  const currentArticles = filteredArticles.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  // ---------------------------------------------------------------------------
  // Entrance animations (scroll-triggered, reversible)
  // ---------------------------------------------------------------------------
  useIsomorphicLayoutEffect(() => {
    if (!data) return;
    registerGSAP();

    const section = sectionRef.current;
    if (!section) return;

    // Reduced motion: no animation, just make sure the pre-hidden images show.
    if (prefersReducedMotion()) {
      gsap.set(
        section.querySelectorAll(
          ".lead-story-img-wrapper, .news-card-img-wrapper",
        ),
        { clipPath: CLIP_VISIBLE },
      );
      return;
    }

    // Grid entrance. Re-callable so it can be rebuilt for new cards.
    const buildGridScroll = (completed: boolean) => {
      const grid = gridContainerRef.current;
      if (!grid) return;

      const cards = grid.querySelectorAll<HTMLElement>(".news-grid-card");
      if (cards.length === 0) return;
      const wrappers = grid.querySelectorAll<HTMLElement>(
        ".news-card-img-wrapper",
      );
      const images = grid.querySelectorAll<HTMLElement>(".news-grid-img");

      // Drop the previous one (it targets cards that no longer exist)
      const old = gridScrollTlRef.current;
      if (old) {
        if (old.scrollTrigger) old.scrollTrigger.kill();
        else old.kill();
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: grid,
          start: "top 85%",
          toggleActions: TOGGLE,
        },
      });

      tl.fromTo(
        cards,
        { autoAlpha: 0, y: 40 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
        },
        0,
      )
        .fromTo(
          wrappers,
          { clipPath: CLIP_HIDDEN },
          {
            clipPath: CLIP_VISIBLE,
            duration: 1.2,
            stagger: 0.12,
            ease: "power3.inOut",
          },
          0,
        )
        .fromTo(
          images,
          { scale: 1.2 },
          { scale: 1, duration: 1.4, stagger: 0.12, ease: "power3.out" },
          0,
        );

      // Cards are already on screen after a page change: start at the end
      // so scrolling up still reverses it cleanly.
      if (completed) tl.progress(1);

      gridScrollTlRef.current = tl;
    };

    const ctx = gsap.context(() => {
      /* 1. HEADER: masthead letters rise, rules draw, animals stand up */
      const headerEl = headerRef.current;
      if (headerEl) {
        const q = <T extends HTMLElement>(sel: string) =>
          headerEl.querySelector<T>(sel);
        const qa = <T extends HTMLElement>(sel: string) =>
          headerEl.querySelectorAll<T>(sel);

        const headerTl = gsap.timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: {
            trigger: headerEl,
            start: "top 85%",
            toggleActions: TOGGLE,
          },
        });

        headerTl
          .fromTo(
            qa(".news-meta-item"),
            { autoAlpha: 0, y: -14 },
            { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1 },
            0,
          )
          .fromTo(
            qa(".news-char"),
            { yPercent: 115 },
            {
              yPercent: 0,
              duration: 1.3,
              ease: "power4.out",
              stagger: { each: 0.045, from: "center" },
            },
            0.1,
          )
          .fromTo(
            q(".news-header-subtitle"),
            { autoAlpha: 0, y: 18 },
            { autoAlpha: 1, y: 0, duration: 0.9 },
            0.7,
          )
          // Rules draw out from the centre
          .fromTo(
            qa(".news-edition-line"),
            { clipPath: "inset(0% 50% 0% 50%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.5,
              ease: "expo.inOut",
            },
            0.55,
          )
          .fromTo(
            qa(".news-edition-item"),
            { autoAlpha: 0, y: 10 },
            { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.12 },
            1.0,
          )
          // Animals rise out of the top rule once the line has reached them
          .fromTo(
            qa(".news-animal"),
            { clipPath: CLIP_RISE_HIDDEN, y: 26 },
            {
              clipPath: CLIP_VISIBLE,
              y: 0,
              duration: 1.2,
              ease: "power3.out",
              stagger: 0.18,
            },
            1.15,
          );
      }

      /* 2. LEAD STORY: image wipes open, headline words rise, copy follows */
      const leadEl = leadStoryRef.current;
      if (leadEl) {
        const leadTl = gsap.timeline({
          scrollTrigger: {
            trigger: leadEl,
            start: "top 80%",
            toggleActions: TOGGLE,
          },
        });

        leadTl
          .fromTo(
            leadEl.querySelector(".lead-story-img-wrapper"),
            { clipPath: CLIP_HIDDEN },
            { clipPath: CLIP_VISIBLE, duration: 1.5, ease: "expo.inOut" },
            0,
          )
          .fromTo(
            leadEl.querySelector(".lead-story-img"),
            { scale: 1.3, yPercent: -8 },
            { scale: 1, yPercent: 0, duration: 2, ease: "power3.out" },
            0,
          )
          .fromTo(
            leadEl.querySelectorAll(".lead-story-word"),
            { yPercent: 115 },
            {
              yPercent: 0,
              duration: 1.1,
              ease: "power4.out",
              stagger: 0.07,
            },
            0.5,
          )
          .fromTo(
            leadEl.querySelectorAll(".lead-story-item"),
            { autoAlpha: 0, y: 24 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.9,
              stagger: 0.1,
              ease: "power3.out",
            },
            0.7,
          );
      }

      /* 3. GRID DIVIDER draws left → right */
      if (gridDividerRef.current) {
        gsap.fromTo(
          gridDividerRef.current,
          { clipPath: "inset(0% 100% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.3,
            ease: "expo.inOut",
            scrollTrigger: {
              trigger: gridDividerRef.current,
              start: "top 88%",
              toggleActions: TOGGLE,
            },
          },
        );
      }

      /* 4. NEWS GRID */
      buildGridScroll(false);

      /* 5. PAGINATION */
      if (paginationRef.current) {
        gsap.fromTo(
          paginationRef.current,
          { autoAlpha: 0, y: 20 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: paginationRef.current,
              start: "top 92%",
              toggleActions: TOGGLE,
            },
          },
        );
      }
    }, section);

    // Lets the page/filter effect rebuild the grid entrance inside this
    // context, so it's still cleaned up on unmount.
    buildGridScrollRef.current = (completed) => {
      ctx.add(() => buildGridScroll(completed));
    };

    return () => {
      buildGridScrollRef.current = null;
      gridScrollTlRef.current = null;
      ctx.revert();
    };
  }, [data]);

  // ---------------------------------------------------------------------------
  // Animate new articles in when page or filter changes.
  // Layout effect = runs before paint, so new cards never flash visible.
  // ---------------------------------------------------------------------------
  useIsomorphicLayoutEffect(() => {
    const key = `${currentPage}|${selectedFilter}`;
    if (prevKeyRef.current === key) return; // mount or Strict Mode re-run
    prevKeyRef.current = key;

    const filterChanged = prevFilterRef.current !== selectedFilter;
    prevFilterRef.current = selectedFilter;

    const grid = gridContainerRef.current;
    if (!grid) return;

    const cards = grid.querySelectorAll<HTMLElement>(".news-grid-card");
    const cardWrappers = grid.querySelectorAll<HTMLElement>(
      ".news-card-img-wrapper",
    );
    const images = grid.querySelectorAll<HTMLElement>(".news-grid-img");

    const finish = () => {
      isAnimatingRef.current = false;
      setIsAnimating(false);
    };

    if (cards.length === 0) {
      finish();
      return;
    }

    if (prefersReducedMotion()) {
      gsap.set(cardWrappers, { clipPath: CLIP_VISIBLE });
      finish();
      return;
    }

    const dir = directionRef.current;

    const tl = gsap.timeline({
      onComplete: () => {
        finish();
        // New cards → new scroll entrance, parked at its end state
        buildGridScrollRef.current?.(true);
        ScrollTrigger.refresh();
        window.lenisInstance?.resize();
      },
    });

    // Pages slide in from the side you're navigating towards
    tl.fromTo(
      cards,
      { autoAlpha: 0, x: dir * 36, y: dir === 0 ? 30 : 0 },
      {
        autoAlpha: 1,
        x: 0,
        y: 0,
        duration: 0.75,
        stagger: 0.09,
        ease: "power3.out",
      },
      0,
    );

    if (cardWrappers.length > 0) {
      tl.fromTo(
        cardWrappers,
        { clipPath: CLIP_HIDDEN },
        {
          clipPath: CLIP_VISIBLE,
          duration: 0.95,
          stagger: 0.09,
          ease: "power3.inOut",
        },
        0,
      );
    }

    if (images.length > 0) {
      tl.fromTo(
        images,
        { scale: 1.14 },
        { scale: 1, duration: 1.05, stagger: 0.09, ease: "power3.out" },
        0,
      );
    }

    // Filter label swaps with a mask rise
    if (filterChanged) {
      const label = sectionRef.current?.querySelector(".news-filter-label");
      if (label) {
        tl.fromTo(
          label,
          { yPercent: 110 },
          { yPercent: 0, duration: 0.7, ease: "power4.out" },
          0.1,
        );
      }
    }

    return () => {
      tl.kill();
    };
  }, [currentPage, selectedFilter]);

  // ---------------------------------------------------------------------------
  // Filter dropdown: close helper with reverse exit animation
  // ---------------------------------------------------------------------------
  const closeFilter = useCallback((callback?: () => void) => {
    setIsFilterOpen(false);

    const menu = filterMenuRef.current;
    if (!menu || prefersReducedMotion()) {
      isFilterClosingRef.current = false;
      setIsFilterMounted(false);
      callback?.();
      return;
    }

    if (isFilterClosingRef.current) return;
    isFilterClosingRef.current = true;

    gsap.killTweensOf(menu);
    gsap.killTweensOf(menu.children);

    const items = Array.from(menu.children);
    const tl = gsap.timeline({
      onComplete: () => {
        isFilterClosingRef.current = false;
        setIsFilterMounted(false);
        callback?.();
      },
    });

    // Reverse animation: items slide back out, menu clips upward and fades out
    tl.to(
      items.slice().reverse(),
      {
        autoAlpha: 0,
        x: 14,
        duration: 0.22,
        stagger: 0.025,
        ease: "power2.in",
      },
      0,
    ).to(
      menu,
      {
        autoAlpha: 0,
        y: -8,
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.3,
        ease: "power3.in",
      },
      0.04,
    );
  }, []);

  const toggleFilter = useCallback(() => {
    if (isFilterOpen) {
      closeFilter();
    } else {
      isFilterClosingRef.current = false;
      setIsFilterMounted(true);
      setIsFilterOpen(true);
    }
  }, [isFilterOpen, closeFilter]);

  // ---------------------------------------------------------------------------
  // Filter dropdown: reveal + staggered options (before paint, so no flash)
  // ---------------------------------------------------------------------------
  useIsomorphicLayoutEffect(() => {
    if (!isFilterOpen || !isFilterMounted) return;
    const menu = filterMenuRef.current;
    if (!menu) return;

    if (prefersReducedMotion()) {
      gsap.set(menu, { autoAlpha: 1 });
      return;
    }

    isFilterClosingRef.current = false;
    gsap.killTweensOf(menu);
    gsap.killTweensOf(menu.children);

    const tl = gsap.timeline();
    tl.fromTo(
      menu,
      { autoAlpha: 0, y: -8, clipPath: "inset(0% 0% 100% 0%)" },
      {
        autoAlpha: 1,
        y: 0,
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.45,
        ease: "power3.out",
      },
      0,
    ).fromTo(
      Array.from(menu.children),
      { autoAlpha: 0, x: 14 },
      {
        autoAlpha: 1,
        x: 0,
        duration: 0.35,
        ease: "power2.out",
        stagger: 0.045,
      },
      0.06,
    );

    return () => {
      tl.kill();
    };
  }, [isFilterOpen, isFilterMounted]);

  // Close filter dropdown on click outside or Escape key
  useEffect(() => {
    if (!isFilterOpen) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (
        filterContainerRef.current &&
        !filterContainerRef.current.contains(e.target as Node)
      ) {
        closeFilter();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeFilter();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown, {
      passive: true,
    });
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFilterOpen, closeFilter]);

  const handlePageChange = (page: number) => {
    if (page === currentPage || isAnimatingRef.current) return;
    isAnimatingRef.current = true;
    setIsAnimating(true);
    directionRef.current = page > currentPage ? 1 : -1;

    // Smooth scroll to top of news grid position
    scrollToGridTop();

    const cards =
      gridContainerRef.current?.querySelectorAll<HTMLElement>(
        ".news-grid-card",
      );

    if (cards && cards.length > 0 && !prefersReducedMotion()) {
      // Exit animation before page update: cards leave the way they'll return
      gsap.to(cards, {
        autoAlpha: 0,
        x: -directionRef.current * 30,
        duration: 0.3,
        stagger: 0.05,
        ease: "power2.in",
        onComplete: () => {
          setCurrentPage(page);
        },
      });
    } else {
      setCurrentPage(page);
    }
  };

  const handleFilterSelect = (filter: string) => {
    if (isAnimatingRef.current) return;
    closeFilter();

    if (filter === selectedFilter) return;

    isAnimatingRef.current = true;
    setIsAnimating(true);
    directionRef.current = 0;

    scrollToGridTop();

    const cards =
      gridContainerRef.current?.querySelectorAll<HTMLElement>(
        ".news-grid-card",
      );

    if (cards && cards.length > 0 && !prefersReducedMotion()) {
      gsap.to(cards, {
        autoAlpha: 0,
        y: -20,
        duration: 0.3,
        stagger: 0.05,
        ease: "power2.in",
        onComplete: () => {
          setSelectedFilter(filter);
          setCurrentPage(1);
        },
      });
    } else {
      setSelectedFilter(filter);
      setCurrentPage(1);
    }
  };

  if (!data) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-white py-12 sm:py-16 md:py-20 text-[#252824]"
      style={{
        backgroundImage: "url('/media-center/bg-texture-pattern.png')",
        backgroundSize: "cover",
        backgroundPosition: "top center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="app-container">
        {/* ================= NEWSPAPER HEADER ================= */}
        <header ref={headerRef} className="relative z-30 w-full">
          {/* Top metadata row */}
          <div className="news-header-meta flex items-center justify-between gap-4 font-jost text-[10px] sm:text-[13px] font-medium tracking-[1px] sm:tracking-[2px] uppercase text-[#252824]">
            <span className="news-meta-item">
              {header.leftTag ?? "RAGHAVA MEDIA CENTER"}
            </span>
            <span className="news-meta-item">
              {header.rightTag ?? "SPECIAL EDITION · NO. 001"}
            </span>
          </div>

          {/* Newspaper Masthead Title */}
          <h1
            aria-label={masthead}
            className="news-masthead-title font-ramillas text-center uppercase font-normal tracking-[2px] text-[#252824] text-4xl sm:text-6xl md:text-7xl lg:text-[86px] xl:text-[100px] mt-6 sm:mt-8 md:mt-20 px-10 sm:px-16 md:px-24 lg:px-28 xl:px-32"
          >
            <SplitChars text={masthead} />
          </h1>

          {/* Tagline / Subtitle */}
          <p className="news-header-subtitle font-jost text-center uppercase tracking-[1px] sm:tracking-[2px] leading-relaxed text-[10px] sm:text-xs md:text-[14px] text-[#252824] mt-3 sm:mt-8 mb-6 sm:mb-8 font-medium px-14 sm:px-20 md:px-0">
            {header.subtitle ?? "DESIGN · PERSPECTIVE · THE BUILT WORLD"}
          </p>

          {/* Edition and Filter Bar with Standing Animals.
              The top/bottom rules are spans (not CSS borders) so GSAP can
              draw them; the transparent border keeps the original metrics. */}
          <div className="news-edition-bar relative z-30 border-y border-transparent py-2.5 sm:py-3 flex items-center justify-between">
            <span
              aria-hidden="true"
              className="news-edition-line pointer-events-none absolute left-0 -top-px w-full border-t border-[#252824]"
            />
            <span
              aria-hidden="true"
              className="news-edition-line pointer-events-none absolute left-0 -bottom-px w-full border-t border-[#252824]"
            />

            {/* Left Animal: Leopard standing on the top border */}
            <div className="news-animal news-animal-leopard absolute -left-5 bottom-[calc(100%-3px)] sm:bottom-[calc(100%-4px)] md:bottom-[calc(100%-5px)] lg:bottom-[calc(100%-6px)] pointer-events-none select-none z-10 w-24 sm:w-32 md:w-44 lg:w-50">
              <Image
                src="/animals/leopard.png"
                alt="Leopard illustration"
                width={2000}
                height={2400}
                className="w-full h-auto object-contain block"
                priority
              />
            </div>

            {/* Right Animal: Horse standing on the top border */}
            <div className="news-animal news-animal-horse absolute -right-5 bottom-[calc(100%-3px)] sm:bottom-[calc(100%-4px)] md:bottom-[calc(100%-5px)] lg:bottom-[calc(100%-6px)] pointer-events-none select-none z-10 w-24 sm:w-32 md:w-44 lg:w-50">
              <Image
                src="/animals/horse.png"
                alt="Horse illustration"
                width={2000}
                height={2400}
                className="w-full -scale-x-100 h-auto object-contain block"
                priority
              />
            </div>

            <span className="news-edition-item font-jost text-[11px] sm:text-sm font-medium tracking-[2px] uppercase text-[#252824]">
              {header.edition ?? "HYDERABAD EDITION"}
            </span>

            {/* Filter dropdown button */}
            <div
              ref={filterContainerRef}
              className="news-edition-item relative z-50"
            >
              <button
                type="button"
                onClick={toggleFilter}
                className="font-jost text-[11px] sm:text-sm font-medium tracking-[2px] uppercase text-[#252824] flex items-center gap-1.5 hover:text-secondary transition-colors cursor-pointer"
                aria-expanded={isFilterOpen}
                aria-label="Filter news articles"
              >
                <span className="inline-block overflow-hidden align-bottom">
                  <span className="news-filter-label block">
                    {selectedFilter}
                  </span>
                </span>
                <span
                  className={`transition-transform duration-200 -translate-y-0.5 ${
                    isFilterOpen ? "rotate-180" : ""
                  }`}
                >
                  <Image
                    src={"/media-center/triangle-down.svg"}
                    alt="down arrow"
                    width={19}
                    height={19}
                  />
                </span>
              </button>

              {isFilterMounted && (
                <div
                  ref={filterMenuRef}
                  className="absolute right-0 top-full mt-2 z-50 min-w-[180px] bg-[#f5f0e7] border border-[#252824]/20 shadow-lg py-1.5 font-jost text-xs uppercase tracking-[0.15em]"
                >
                  {filterOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleFilterSelect(opt)}
                      className={`w-full text-left px-4 py-2 hover:bg-[#e8e1d5] transition-colors cursor-pointer ${
                        selectedFilter === opt
                          ? "font-semibold text-[#1c1b18]"
                          : "text-[#555]"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ================= LEAD STORY SECTION ================= */}
        {leadStory && (
          <article
            ref={leadStoryRef}
            className="relative z-10 py-8 sm:py-10 lg:py-12"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Featured Image with Clip Path */}
              <div className="lg:col-span-6 xl:col-span-7">
                <div
                  className="lead-story-img-wrapper group relative w-full aspect-4/3 sm:aspect-16/11 overflow-hidden will-change-[clip-path,transform]"
                  style={{ clipPath: CLIP_HIDDEN }}
                >
                  {/* GSAP owns this element's transform (entrance scale) */}
                  <div className="lead-story-img absolute inset-0 will-change-transform">
                    {/* CSS owns the hover scale on the inner image */}
                    <Image
                      src={leadStory.image}
                      alt={leadStory.alt ?? leadStory.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      priority
                    />
                  </div>
                </div>
              </div>

              {/* Lead Content */}
              <div className="lg:col-span-6 xl:col-span-5">
                <div className="h-full flex flex-col">
                  {leadStory.category && (
                    <span className="lead-story-item block font-jost text-[11px] sm:text-[13px] font-medium tracking-[2px] text-[#A1885D] uppercase mb-2 sm:mb-8">
                      {leadStory.category}
                    </span>
                  )}

                  <h2 className="font-ramillas text-2xl sm:text-[29px] font-medium text-[#1c1b18] uppercase">
                    <SplitWords text={leadStory.title} />
                  </h2>

                  <p className="lead-story-item font-jost text-xs sm:text-[13px] text-[#636363] mt-2 sm:mt-6 mb-4 sm:mb-6">
                    {leadStory.date}
                  </p>

                  <div className="lead-story-item font-jost text-xs sm:text-[13px] text-[#252824] leading-5.5 text-justify font-light space-y-3 sm:space-y-4">
                    {Array.isArray(leadStory.description) ? (
                      leadStory.description.map((paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      ))
                    ) : (
                      <p>{leadStory.description}</p>
                    )}
                  </div>
                  {/* Lead Action & Publication Logo */}
                  <div className="lead-story-item mt-auto md:mt-6 lg:mt-auto pb-14.25 md:pb-2 lg:pb-14.25 flex items-end justify-between">
                    <a
                      href={leadStory.link ?? "#"}
                      target={
                        leadStory.link?.startsWith("http")
                          ? "_blank"
                          : undefined
                      }
                      rel={
                        leadStory.link?.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="group/link font-jost inline-flex items-center gap-2 text-sm border-b pb-2 border-secondary uppercase text-[#282828] leading-6.5"
                    >
                      <span>READ ORIGINAL</span>
                      <Image
                        src="/media-center/arrow-right-dark.svg"
                        alt=""
                        width={20}
                        height={20}
                        className="w-5 h-5 transition-transform duration-300 group-hover/link:translate-x-1"
                      />
                    </a>

                    <div className="relative h-6 sm:h-7 w-32 sm:w-40 flex items-center justify-end">
                      <Image
                        src={leadStory.sourceLogo}
                        alt={leadStory.sourceName}
                        width={160}
                        height={21}
                        quality={100}
                        className="max-h-6 sm:max-h-7 w-auto object-contain"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        )}

        {/* ================= HORIZONTAL DIVIDER ================= */}
        <div ref={gridDividerRef} className="border-t border-[#252824]" />

        {/* ================= 3-COLUMN NEWS GRID ================= */}
        <div
          ref={gridContainerRef}
          className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-[auto_auto_auto_1fr_auto] divide-y md:divide-y-0 md:divide-x divide-[#252824] py-8 sm:py-10"
        >
          {currentArticles.map((article) => (
            <article
              key={article.id}
              className="news-grid-card group flex flex-col justify-between md:grid md:row-span-5 md:grid-rows-subgrid py-6 md:py-0 px-0 md:px-5 lg:px-8 first:md:pl-0 last:md:pr-0 will-change-[transform,opacity]"
            >
              <h3 className="font-ramillas text-xl sm:text-[22px] lg:text-[24px] xl:text-[30px] font-medium text-[#252824] uppercase transition-colors duration-300 group-hover:text-secondary">
                {article.title}
              </h3>

              <p className="font-jost text-[13px] font-normal lg:leading-5.5 leading-normal text-justify text-[#636363] mt-2 mb-4 sm:mb-5">
                {article.date}
              </p>

              {/* Card Image with Clip Path (pre-hidden so it never flashes) */}
              <div
                className="news-card-img-wrapper relative w-full min-h-[270px] aspect-16/10 overflow-hidden mb-4 sm:mb-5 will-change-[clip-path,transform]"
                style={{ clipPath: CLIP_HIDDEN }}
              >
                {/* GSAP owns this element's transform (entrance scale) */}
                <div className="news-grid-img absolute inset-0 will-change-transform">
                  {/* CSS owns the hover scale on the inner image */}
                  <Image
                    src={article.image}
                    alt={article.alt ?? article.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    loading="eager"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
              </div>

              <p className="font-jost text-xs sm:text-[13px] text-[#252824] text-justify leading-5.5 font-light mb-6">
                {Array.isArray(article.description)
                  ? article.description[0]
                  : article.description}
              </p>

              {/* Card Footer: Action & Logo */}
              <div className="pt-4 flex items-center justify-between md:gap-2 lg:gap-0 mt-auto">
                <a
                  href={article.link ?? "#"}
                  target={
                    article.link?.startsWith("http") ? "_blank" : undefined
                  }
                  rel={
                    article.link?.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                  className="group/link font-jost inline-flex items-center gap-2 md:gap-1 lg:gap-2 text-sm md:text-[10px] lg:text-sm border-b pb-2 md:pb-1 lg:pb-2 border-secondary uppercase text-[#282828] leading-6.5 md:leading-none lg:leading-6.5 whitespace-nowrap shrink-0"
                >
                  <span>READ ORIGINAL</span>
                  <Image
                    src="/media-center/arrow-right-dark.svg"
                    alt=""
                    width={20}
                    height={20}
                    className="w-5 h-5 md:w-3.5 md:h-3.5 lg:w-5 lg:h-5 transition-transform duration-300 group-hover/link:translate-x-1"
                  />
                </a>

                <div className="relative h-10 sm:h-12.5 md:h-6 lg:h-12.5 w-24 sm:w-37.5 md:w-auto md:min-w-0 md:max-w-[100px] lg:max-w-none lg:w-37.5 flex items-center justify-end">
                  <Image
                    src={article.sourceLogo}
                    alt={article.sourceName}
                    width={150}
                    height={50}
                    className="max-h-10 sm:max-h-12.5 md:max-h-5 lg:max-h-12.5 w-auto object-contain"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* ================= PAGINATION ================= */}
        {totalPages > 1 && (
          <nav
            ref={paginationRef}
            aria-label="News pagination"
            className="pt-8 sm:pt-12 flex items-start justify-center gap-4.25"
          >
            {Array.from({ length: totalPages }, (_, index) => {
              const pageNumber = index + 1;
              const isActive = currentPage === pageNumber;

              return (
                <button
                  key={pageNumber}
                  type="button"
                  disabled={isAnimating}
                  onClick={() => handlePageChange(pageNumber)}
                  className="group relative flex flex-col items-center py-1.25 cursor-pointer transition-opacity duration-200 disabled:opacity-50"
                  aria-current={isActive ? "page" : undefined}
                  aria-label={`Go to page ${pageNumber}`}
                >
                  <span
                    className={`font-jost text-sm font-medium transition-colors duration-200`}
                  >
                    {pageNumber}
                  </span>
                  <span
                    className={`w-3.75 h-[1.5px] bg-[#252824] mt-1 transition-all duration-300 ${
                      isActive
                        ? "opacity-100 scale-x-100"
                        : "opacity-0 scale-x-0 group-hover:opacity-40 group-hover:scale-x-75"
                    }`}
                  />
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </section>
  );
}
