"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Check, ChevronDown } from "lucide-react";
import Lightbox, { Slide } from "yet-another-react-lightbox";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Download from "yet-another-react-lightbox/plugins/download";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Video from "yet-another-react-lightbox/plugins/video";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import "yet-another-react-lightbox/plugins/counter.css";
import "yet-another-react-lightbox/plugins/captions.css";
import { gsap, ScrollTrigger, registerGSAP } from "@/website/utils/gsap";

export interface ConstructionMediaItem {
  type: "image" | "video";
  src: string;
  alt: string;
  thumbnail?: string;
  poster?: string;
  title?: string;
}

export interface ConstructionUpdateEntry {
  id: string;
  year: string;
  month: string;
  tower: string;
  dateLabel: string;
  description: string;
  items: ConstructionMediaItem[];
}

export interface ConstructionUpdateProps {
  headingLine1: string;
  headingLine2: string;
  cursiveText: string;
  mascotImage: string;
  mascotAlt: string;
  showUpdatesLabel: string;
  updates: ConstructionUpdateEntry[];
}

interface FilterSelectProps {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}

function FilterSelect({ label, value, options, onChange }: FilterSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative flex-1 min-w-0 sm:min-w-[180px] md:min-w-[130px] lg:min-w-[180px]"
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full h-10 px-2.5 sm:px-3.5 rounded-sm border border-primary/60 bg-transparent flex items-center justify-between gap-1.5 sm:gap-2 font-jost text-[10px] sm:text-xs tracking-[0.08em] sm:tracking-[0.12em] uppercase text-black cursor-pointer"
      >
        <span className="truncate">{value}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 text-black transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={1.5}
        />
      </button>

      <ul
        role="listbox"
        aria-label={label}
        aria-hidden={!open}
        className={`absolute left-0 top-full mt-1.5 w-full z-40 rounded-md border border-[#252824]/15 bg-[#F5F0E7]/95 backdrop-blur-md p-1.5 shadow-[0_12px_28px_-6px_rgba(24,60,53,0.18)] max-h-56 overflow-y-auto space-y-0.5 origin-top transition-all duration-200 ease-out ${
          open
            ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
            : "opacity-0 -translate-y-1.5 scale-95 pointer-events-none"
        }`}
      >
        {options.map((option) => {
          const isSelected = option === value;
          return (
            <li key={option}>
              <button
                type="button"
                role="option"
                aria-selected={isSelected}
                tabIndex={open ? 0 : -1}
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                }}
                className={`w-full rounded-sm px-3 py-2 flex items-center justify-between gap-2 text-left font-jost text-[11px] sm:text-xs tracking-[0.12em] uppercase transition-colors duration-150 cursor-pointer ${
                  isSelected
                    ? "bg-primary text-white font-medium"
                    : "text-[#252824]/85 hover:bg-primary/10 hover:text-primary"
                }`}
              >
                <span className="truncate">{option}</span>
                {isSelected && (
                  <Check
                    className="w-3.5 h-3.5 shrink-0 text-secondary"
                    strokeWidth={2}
                  />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function ConstructionUpdate({
  headingLine1,
  headingLine2,
  cursiveText,
  mascotImage,
  mascotAlt,
  showUpdatesLabel,
  updates,
}: ConstructionUpdateProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const elephantRef = useRef<HTMLDivElement>(null);
  const rightSectionRef = useRef<HTMLDivElement>(null);

  const initialUpdate = updates[0];
  const [selectedYear, setSelectedYear] = useState(initialUpdate.year);
  const [selectedMonth, setSelectedMonth] = useState(initialUpdate.month);
  const [selectedTower, setSelectedTower] = useState(initialUpdate.tower);
  const [activeUpdate, setActiveUpdate] =
    useState<ConstructionUpdateEntry>(initialUpdate);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const years = useMemo(
    () => Array.from(new Set(updates.map((u) => u.year))),
    [updates],
  );

  const months = useMemo(
    () =>
      Array.from(
        new Set(
          updates.filter((u) => u.year === selectedYear).map((u) => u.month),
        ),
      ),
    [updates, selectedYear],
  );

  const towers = useMemo(
    () =>
      Array.from(
        new Set(
          updates
            .filter(
              (u) => u.year === selectedYear && u.month === selectedMonth,
            )
            .map((u) => u.tower),
        ),
      ),
    [updates, selectedYear, selectedMonth],
  );

  const handleYearChange = (year: string) => {
    setSelectedYear(year);
    const matchingForYear = updates.filter((u) => u.year === year);
    const nextMonth = matchingForYear.some((u) => u.month === selectedMonth)
      ? selectedMonth
      : (matchingForYear[0]?.month ?? selectedMonth);
    setSelectedMonth(nextMonth);

    const matchingForMonth = matchingForYear.filter(
      (u) => u.month === nextMonth,
    );
    const nextTower = matchingForMonth.some((u) => u.tower === selectedTower)
      ? selectedTower
      : (matchingForMonth[0]?.tower ?? selectedTower);
    setSelectedTower(nextTower);
  };

  const handleMonthChange = (month: string) => {
    setSelectedMonth(month);
    const matchingForMonth = updates.filter(
      (u) => u.year === selectedYear && u.month === month,
    );
    const nextTower = matchingForMonth.some((u) => u.tower === selectedTower)
      ? selectedTower
      : (matchingForMonth[0]?.tower ?? selectedTower);
    setSelectedTower(nextTower);
  };

  const handleShowUpdates = () => {
    const match =
      updates.find(
        (u) =>
          u.year === selectedYear &&
          u.month === selectedMonth &&
          u.tower === selectedTower,
      ) ??
      updates.find(
        (u) => u.year === selectedYear && u.month === selectedMonth,
      ) ??
      updates.find((u) => u.year === selectedYear) ??
      updates[0];

    if (match) {
      setActiveUpdate(match);
    }
  };

  useEffect(() => {
    registerGSAP();

    let ctx: gsap.Context | undefined;
    let cancelled = false;

    document.fonts.ready.then(() => {
      if (cancelled || !sectionRef.current) return;

      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top center",
            toggleActions: "play none none reverse",
          },
        });

        if (headingRef.current) {
          tl.fromTo(
            headingRef.current,
            { clipPath: "inset(-30% 100% -40% -25%)" },
            {
              clipPath: "inset(-30% -25% -40% -25%)",
              duration: 1.8,
              ease: "power2.inOut",
              clearProps: "clipPath",
            },
          );
        }

        if (elephantRef.current) {
          tl.fromTo(
            elephantRef.current,
            { opacity: 0, x: -70 },
            {
              opacity: 1,
              x: 0,
              duration: 1.6,
              ease: "power2.out",
              clearProps: "transform",
            },
            "<+0.3",
          );
        }

        if (rightSectionRef.current) {
          tl.fromTo(
            rightSectionRef.current,
            { opacity: 0, y: 90 },
            {
              opacity: 1,
              y: 0,
              duration: 1.7,
              ease: "power2.out",
              clearProps: "transform",
            },
            "<+0.25",
          );
        }
      }, sectionRef);

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  const visibleItems = activeUpdate.items.slice(0, 4);
  const extraCount = Math.max(0, activeUpdate.items.length - 4);

  const slides: Slide[] = activeUpdate.items.map((item) =>
    item.type === "video"
      ? {
          type: "video",
          poster: item.thumbnail ?? item.poster,
          title: item.title ?? item.alt,
          sources: [{ src: item.src, type: "video/mp4" }],
        }
      : {
          src: item.src,
          alt: item.alt,
          title: item.title ?? item.alt,
          download: item.src,
        },
  );

  const openLightboxAt = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-[#EEE7DA] text-[#252824] overflow-hidden py-8 sm:py-14 lg:py-20 lg:min-h-[85dvh] flex items-center"
    >
      <div className="app-container w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[0.78fr_1.42fr] gap-5 sm:gap-8 lg:gap-14 items-stretch">
          {/* Left Column: Heading at top + Elephant at bottom */}
          <div className="flex flex-row items-center justify-between gap-2 lg:flex-col lg:items-stretch lg:justify-between lg:gap-12">
            {/* Heading */}
            <div
              ref={headingRef}
              style={{ clipPath: "inset(-30% 100% -40% -25%)" }}
              className="relative z-10 pl-2 sm:pl-4 lg:pl-8 pt-1"
            >
              <h2 className="font-ramillas uppercase font-light text-[#252824] leading-[1.05] text-[22px] sm:text-[32px] md:text-[36px] lg:text-[36px] xl:text-[44px]">
                <span className="block whitespace-nowrap pl-0 lg:pl-[0.5em]">
                  {headingLine1}
                </span>
                <span className="block pl-[2.8em] lg:pl-[3.5em] mt-[0.12em] whitespace-nowrap">
                  {headingLine2}
                </span>
              </h2>
              <span className="block font-altesse text-primary font-normal leading-[0.8] text-[60px] sm:text-[90px] md:text-[104px] lg:text-[110px] xl:text-[136px] -mt-[0.26em] ml-[0.04em] sm:-ml-[0.06em] lg:-ml-[0.14em] select-none pointer-events-none">
                {cursiveText}
              </span>
            </div>

            {/* Elephant Illustration */}
            <div
              ref={elephantRef}
              style={{ opacity: 0 }}
              className="relative w-[88px] sm:w-[140px] md:w-[175px] lg:w-[235px] xl:w-[260px] shrink-0 aspect-[512/770] select-none pointer-events-none"
            >
              <Image
                src={mascotImage}
                alt={mascotAlt}
                fill
                sizes="(max-width: 640px) 88px, (max-width: 1024px) 140px, 260px"
                className="object-contain object-bottom-left"
              />
            </div>
          </div>

          {/* Right Column: Filter Bar + Flush 2x2 Media Grid + Caption */}
          <div
            ref={rightSectionRef}
            style={{ opacity: 0 }}
            className="flex flex-col justify-center gap-4 sm:gap-7"
          >
            {/* Filter Controls */}
            <div className="grid grid-cols-3 sm:flex sm:flex-nowrap items-center gap-2 sm:gap-4 md:gap-3 lg:gap-4">
              <FilterSelect
                label="Select year"
                value={selectedYear}
                options={years}
                onChange={handleYearChange}
              />
              <FilterSelect
                label="Select month"
                value={selectedMonth}
                options={months}
                onChange={handleMonthChange}
              />
              <FilterSelect
                label="Select tower"
                value={selectedTower}
                options={towers}
                onChange={setSelectedTower}
              />
              <button
                type="button"
                onClick={handleShowUpdates}
                className="col-span-3 sm:col-span-1 h-10 px-6 md:px-4 lg:px-6 rounded-sm bg-primary text-[#F9F4EE] font-jost text-[11px] sm:text-[13px] sm:min-w-[180px] md:min-w-[150px] lg:min-w-[180px] tracking-[0.8px] uppercase whitespace-nowrap hover:bg-primary/90 transition-colors cursor-pointer w-full sm:w-auto"
              >
                {showUpdatesLabel}
              </button>
            </div>

            {/* Flush 2x2 Media Grid */}
            <div className="grid grid-cols-2 gap-0 w-full overflow-hidden">
              {visibleItems.map((item, idx) => {
                const isOverflowTile = idx === 3 && extraCount > 0;
                const itemThumbnail = item.thumbnail ?? item.poster;

                return (
                  <button
                    key={`${item.src}-${idx}`}
                    type="button"
                    onClick={() => openLightboxAt(idx)}
                    aria-label={
                      isOverflowTile
                        ? `View ${extraCount} more construction updates`
                        : `View ${item.alt}`
                    }
                    className="group block w-full p-0 m-0 border-0 leading-none text-left cursor-pointer focus:outline-none"
                  >
                    <span className="relative block w-full aspect-[16/10] overflow-hidden bg-[#183C35]/10">
                      {item.type === "video" ? (
                        <>
                          {itemThumbnail ? (
                            <Image
                              src={itemThumbnail}
                              alt={item.alt}
                              fill
                              sizes="(max-width: 1024px) 50vw, 32vw"
                              className={`object-cover ${
                                isOverflowTile ? "blur-md scale-110" : ""
                              }`}
                            />
                          ) : (
                            <video
                              src={item.src}
                              muted
                              playsInline
                              preload="metadata"
                              className={`w-full h-full object-cover block ${
                                isOverflowTile ? "blur-md scale-110" : ""
                              }`}
                            />
                          )}
                          {!isOverflowTile && (
                            <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20 transition-colors duration-300 group-hover:bg-black/30">
                              <span className="w-10 h-10 sm:w-14 sm:h-14 rounded-full border border-white/85 bg-black/15 backdrop-blur-xs flex items-center justify-center font-jost text-[9px] sm:text-[11px] tracking-[0.18em] uppercase text-white transition-transform duration-300 group-hover:scale-105">
                                PLAY
                              </span>
                            </span>
                          )}
                        </>
                      ) : (
                        <Image
                          src={item.src}
                          alt={item.alt}
                          fill
                          sizes="(max-width: 1024px) 50vw, 32vw"
                          className={`object-cover transition-transform duration-700 ease-out ${
                            isOverflowTile
                              ? "blur-[20px] scale-110"
                              : "scale-[1.015] group-hover:scale-[1.06]"
                          }`}
                        />
                      )}

                      {isOverflowTile && (
                        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20 transition-colors duration-300 group-hover:bg-black/35">
                          <span className="font-jost text-xl sm:text-3xl font-normal tracking-wide text-white">
                            +{extraCount}
                          </span>
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom Caption & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 items-start gap-2 sm:gap-0">
              <p className="font-jost text-xs sm:text-sm leading-normal lg:leading-6.5 text-[#252824]">
                {activeUpdate.description}
              </p>
              <span className="font-jost text-[11px] sm:text-[13px] font-medium tracking-[2px] uppercase text-[#A1885D] whitespace-nowrap sm:justify-self-end">
                {activeUpdate.dateLabel}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox for Images & Videos */}
      <Lightbox
        open={lightboxOpen}
        close={() => setLightboxOpen(false)}
        index={lightboxIndex}
        slides={slides}
        className="font-jost"
        plugins={[
          Fullscreen,
          Thumbnails,
          Zoom,
          Counter,
          Download,
          Captions,
          Video,
        ]}
        zoom={{
          maxZoomPixelRatio: 3,
          zoomInMultiplier: 2,
          scrollToZoom: true,
        }}
        video={{ autoPlay: true }}
        captions={{ showToggle: true }}
        counter={{ container: { style: { top: "unset", bottom: 0 } } }}
      />
    </section>
  );
}
