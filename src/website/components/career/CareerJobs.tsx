"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger } from "@/website/utils/gsap";
import JobDetailsModal from "@/website/components/career/JobDetailsModal";

export interface JobItem {
  id: string;
  title: string;
  category: string;
  location: string;
  department?: string;
  type?: string;
  experience?: string;
  workplaceType?: string;
  image: string;
  overview?: string;
  responsibilities?: string[];
  qualifications?: string[];
  benefits?: string[];
  skills?: string[];
}

export interface CareerJobsProps {
  jobs?: JobItem[];
  data?: JobItem[];
  className?: string;
}


export default function CareerJobs({
  jobs: jobsProp,
  data,
  className = "",
}: CareerJobsProps) {
  const jobs = data ?? jobsProp ?? [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedJob, setSelectedJob] = useState<JobItem | null>(null);

  const containerRef = useRef<HTMLElement>(null);
  const pinnedContentRef = useRef<HTMLDivElement>(null);
  const imageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);

  const tabListRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const isProgrammaticScrollRef = useRef(false);
  const scrollTweenRef = useRef<ReturnType<typeof gsap.to> | null>(null);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Smooth click scroll to corresponding job in the pinned timeline
  const handleJobSelect = useCallback(
    (index: number) => {
      setActiveIndex(index);
      isProgrammaticScrollRef.current = true;

      if (scrollTweenRef.current) {
        scrollTweenRef.current.kill();
        scrollTweenRef.current = null;
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
        scrollTimeoutRef.current = null;
      }

      const st = ScrollTrigger.getById("career-jobs-pin-trigger");
      if (st) {
        const total = jobs.length - 1;
        if (total <= 0) {
          isProgrammaticScrollRef.current = false;
          return;
        }
        const targetProgress = index / total;
        const targetScroll = st.start + targetProgress * (st.end - st.start);

        scrollTweenRef.current = gsap.to(window, {
          scrollTo: { y: targetScroll, autoKill: true },
          duration: 0.5,
          ease: "power2.out",
          onComplete: () => {
            isProgrammaticScrollRef.current = false;
            scrollTweenRef.current = null;
          },
          onInterrupt: () => {
            isProgrammaticScrollRef.current = false;
            scrollTweenRef.current = null;
          },
        });

        scrollTimeoutRef.current = setTimeout(() => {
          isProgrammaticScrollRef.current = false;
        }, 600);
      } else {
        isProgrammaticScrollRef.current = false;
      }
    },
    [jobs.length],
  );

  // const handlePrev = useCallback(() => {
  //   if (activeIndex > 0) {
  //     handleJobSelect(activeIndex - 1);
  //   }
  // }, [activeIndex, handleJobSelect]);

  // const handleNext = useCallback(() => {
  //   if (activeIndex < jobs.length - 1) {
  //     handleJobSelect(activeIndex + 1);
  //   }
  // }, [activeIndex, jobs.length, handleJobSelect]);

  // Clean up any ongoing scroll tween on unmount
  useEffect(() => {
    return () => {
      if (scrollTweenRef.current) {
        scrollTweenRef.current.kill();
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  // Keep active tab centered in horizontal scroll view on mobile without window scroll jank
  useEffect(() => {
    const container = tabListRef.current;
    const activeTab = tabRefs.current[activeIndex];
    if (activeTab && container) {
      const containerRect = container.getBoundingClientRect();
      const tabRect = activeTab.getBoundingClientRect();
      const currentTabLeftInScrollArea =
        container.scrollLeft + (tabRect.left - containerRect.left);
      const targetScrollLeft =
        currentTabLeftInScrollArea -
        container.clientWidth / 2 +
        tabRect.width / 2;

      container.scrollTo({
        left: Math.max(0, targetScrollLeft),
        behavior: "smooth",
      });
    }
  }, [activeIndex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || jobs.length <= 1) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // ================= DESKTOP PINNED ANIMATION =================
      mm.add("(min-width: 1024px)", () => {
        const stepScroll = 800;
        const totalScroll = (jobs.length - 1) * stepScroll;

        const tl = gsap.timeline({
          scrollTrigger: {
            id: "career-jobs-pin-trigger",
            trigger: container,
            start: "top top",
            end: `+=${totalScroll}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (isProgrammaticScrollRef.current) return;
              const progress = self.progress;
              const computedIndex = Math.min(
                jobs.length - 1,
                Math.max(0, Math.round(progress * (jobs.length - 1))),
              );
              setActiveIndex(computedIndex);
            },
          },
        });

        // Setup sequential clip-path reveal for images & fade in for content
        jobs.slice(1).forEach((_, i) => {
          const nextIdx = i + 1;
          const prevIdx = i;
          const imgEl = imageRefs.current[nextIdx];
          const prevContent = contentRefs.current[prevIdx];
          const nextContent = contentRefs.current[nextIdx];
          const time = i * 1;

          // 1. Clip path reveal of incoming image
          if (imgEl) {
            tl.fromTo(
              imgEl,
              { clipPath: "inset(100% 0% 0% 0%)" },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 1,
                ease: "none",
              },
              time,
            );
          }

          // 2. Fade out previous content overlay
          if (prevContent) {
            tl.to(
              prevContent,
              {
                opacity: 0,
                y: -18,
                duration: 0.35,
                ease: "power2.in",
              },
              time + 0.05,
            );
          }

          // 3. Fade in incoming content overlay
          if (nextContent) {
            tl.fromTo(
              nextContent,
              { opacity: 0, y: 22 },
              {
                opacity: 1,
                y: 0,
                duration: 0.55,
                ease: "power2.out",
              },
              time + 0.35,
            );
          }
        });

        tl.to({}, { duration: 0.3 });
      });

      // ================= MOBILE RESPONSIVE ANIMATION =================
      mm.add("(max-width: 1023px)", () => {
        const stepScroll = 500;
        const totalScroll = (jobs.length - 1) * stepScroll;

        const mobTl = gsap.timeline({
          scrollTrigger: {
            id: "career-jobs-pin-trigger",
            trigger: container,
            start: "top top",
            end: `+=${totalScroll}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (isProgrammaticScrollRef.current) return;
              const progress = self.progress;
              const computedIndex = Math.min(
                jobs.length - 1,
                Math.max(0, Math.round(progress * (jobs.length - 1))),
              );
              setActiveIndex(computedIndex);
            },
          },
        });

        jobs.slice(1).forEach((_, i) => {
          const nextIdx = i + 1;
          const prevIdx = i;
          const imgEl = imageRefs.current[nextIdx];
          const prevContent = contentRefs.current[prevIdx];
          const nextContent = contentRefs.current[nextIdx];
          const time = i * 1;

          if (imgEl) {
            mobTl.fromTo(
              imgEl,
              { clipPath: "inset(100% 0% 0% 0%)" },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 1,
                ease: "none",
              },
              time,
            );
          }

          if (prevContent) {
            mobTl.to(
              prevContent,
              {
                opacity: 0,
                y: -18,
                duration: 0.35,
                ease: "power2.in",
              },
              time + 0.05,
            );
          }

          if (nextContent) {
            mobTl.fromTo(
              nextContent,
              { opacity: 0, y: 22 },
              {
                opacity: 1,
                y: 0,
                duration: 0.55,
                ease: "power2.out",
              },
              time + 0.35,
            );
          }
        });

        mobTl.to({}, { duration: 0.3 });
      });
    }, container);

    return () => ctx.revert();
  }, [jobs]);

  return (
    <section
      ref={containerRef}
      className={`relative w-full min-h-screen bg-[#F5F0E7] text-primary overflow-hidden ${className}`.trim()}
    >
      <div
        ref={pinnedContentRef}
        className="w-full h-dvh lg:h-screen app-container flex flex-col justify-center py-4 lg:py-0"
      >
        {/* Main Grid: Left Titles + Right Framed Image Card */}
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-3 sm:gap-6 md:gap-8 lg:gap-14 items-center justify-center">
          {/* ================= MOBILE / TABLET HEADER & JOB TABS (lg:hidden) ================= */}
          <div className="flex lg:hidden flex-col items-center w-full max-w-[340px] xs:max-w-[380px] sm:max-w-[440px] md:max-w-[660px]">
            {/* Header row: Tag + Prev/Next Counter */}
            <div className="flex items-center justify-between w-full mb-1 sm:mb-2 px-1">
              <span className="font-jost text-[11px] sm:text-xs md:text-sm tracking-[2px] uppercase text-secondary font-medium">
                OPEN ROLES
              </span>
              <div className="flex items-center gap-2">
                {/* <button
                  type="button"
                  onClick={handlePrev}
                  disabled={activeIndex === 0}
                  aria-label="Previous job"
                  className="p-1 text-primary/40 disabled:opacity-20 hover:text-primary transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <svg
                    className="w-3.5 h-3.5 rotate-180"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button> */}
                <span className="font-jost text-[11px] sm:text-xs md:text-sm tracking-wider text-primary/60 font-medium select-none">
                  0{activeIndex + 1} / 0{jobs.length}
                </span>
                {/* <button
                  type="button"
                  onClick={handleNext}
                  disabled={activeIndex === jobs.length - 1}
                  aria-label="Next job"
                  className="p-1 text-primary/40 disabled:opacity-20 hover:text-primary transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <svg
                    className="w-3.5 h-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button> */}
              </div>
            </div>

            {/* Horizontal Scrollable Tabs */}
            <div
              ref={tabListRef}
              className="relative flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar w-full pt-4 pb-8 px-1 select-none"
            >
              {jobs.map((job, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={`mob-tab-${job.id}-${idx}`}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => handleJobSelect(idx)}
                    className={`shrink-0 font-ramillas text-lg sm:text-2xl md:text-[26px] uppercase transition-colors duration-300 pb-1 border-b-2 cursor-pointer flex items-center font-medium ${
                      isActive
                        ? "text-primary border-secondary"
                        : "text-primary/30 border-transparent hover:text-primary/60"
                    }`}
                  >
                    <span>{job.title}</span>
                    <span
                      className={`inline-flex items-center justify-center transition-all duration-300 overflow-hidden shrink-0 ${
                        isActive
                          ? "w-3.5 sm:w-4 opacity-100 scale-100 ml-1.5"
                          : "w-0 opacity-0 scale-50 ml-0 pointer-events-none"
                      }`}
                    >
                      <Image
                        src="/career/arrow-up-right.svg"
                        width={18}
                        height={18}
                        alt=""
                        className="w-3.5 h-3.5 sm:w-4 sm:h-4 object-contain shrink-0"
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ================= DESKTOP LEFT COLUMN: JOB TITLES ================= */}
          <div className="hidden lg:flex lg:col-span-7 flex-col justify-between h-[550px] space-y-0 select-none">
            {jobs.map((job, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={`${job.id}-${idx}`}
                  type="button"
                  onClick={() => handleJobSelect(idx)}
                  className="group relative flex items-center gap-3 sm:gap-4 md:gap-5 text-left transition-all duration-300 cursor-pointer w-fit"
                >
                  <span
                    className={`font-ramillas text-2xl sm:text-3xl md:text-4xl lg:text-[46px] xl:text-[50px] uppercase font-medium transition-colors duration-300 leading-normal ${
                      isActive
                        ? "text-primary"
                        : "text-primary/20 hover:text-primary/50"
                    }`}
                  >
                    {job.title}
                  </span>

                  {/* Arrow Icon next to active job */}
                  <span
                    className={`inline-flex items-center justify-center transition-all duration-300 ${
                      isActive
                        ? "opacity-100 scale-100 translate-x-0"
                        : "opacity-0 scale-75 -translate-x-2 pointer-events-none"
                    }`}
                  >
                    <Image
                      src="/career/arrow-up-right.svg"
                      width={46}
                      height={46}
                      alt="arrow up right icon"
                    />
                  </span>
                </button>
              );
            })}
          </div>

          {/* ================= RIGHT COLUMN: FRAMED IMAGE CARD ================= */}
          <div className="w-full lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[310px] xs:max-w-[340px] sm:max-w-[380px] md:max-w-[540px] lg:max-w-[423px] lg:w-[423px] h-[370px] xs:h-[400px] sm:h-[460px] md:h-[min(660px,68dvh)] lg:h-[550px]">
              {/* Architectural Offset Decorative Frame */}
              <div
                aria-hidden="true"
                className="absolute -top-3.5 -left-3.5 sm:-top-[28px] sm:-left-[32px] lg:-top-[28px] w-[86%] sm:w-[298px] md:w-[380px] lg:w-[298px] h-[calc(100%+28px)] sm:h-[calc(100%+56px)] lg:h-[calc(100%+56px)] border border-secondary pointer-events-none z-0"
              />

              {/* Main Card with Stacked Images & Clip-Path */}
              <div className="relative w-full h-full overflow-hidden rounded-none bg-primary/10 z-10">
                {jobs.map((job, idx) => (
                  <div
                    key={`img-${job.id}-${idx}`}
                    ref={(el) => {
                      imageRefs.current[idx] = el;
                    }}
                    className="absolute inset-0 w-full h-full"
                    style={{
                      zIndex: idx + 1,
                      willChange: "clip-path",
                      clipPath:
                        idx === 0
                          ? "inset(0% 0% 0% 0%)"
                          : "inset(100% 0% 0% 0%)",
                    }}
                  >
                    <Image
                      src={job.image || "/career/jobs/architect.png"}
                      alt={job.title}
                      fill
                      sizes="(max-width: 768px) 340px, 50vw"
                      loading="eager"
                      className="object-cover object-center"
                    />
                  </div>
                ))}

                {/* Rectangle 11: Figma Progressive Blur (Start blur: 0, End blur: 30) & Linear Gradient */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[220px] sm:h-[262px] pointer-events-none z-20 overflow-hidden"
                >
                  {/* Progressive Blur Layer 1: Subtle initial softening (0px to 4px) */}
                  <div
                    className="absolute inset-0"
                    style={{
                      backdropFilter: "blur(4px)",
                      WebkitBackdropFilter: "blur(4px)",
                      maskImage:
                        "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 20%, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 50%)",
                      WebkitMaskImage:
                        "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 20%, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 50%)",
                    }}
                  />
                  {/* Progressive Blur Layer 2: Mid-range blur (4px to 12px) */}
                  <div
                    className="absolute inset-0"
                    style={{
                      backdropFilter: "blur(12px)",
                      WebkitBackdropFilter: "blur(12px)",
                      maskImage:
                        "linear-gradient(to bottom, rgba(0,0,0,0) 20%, rgba(0,0,0,1) 45%, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 75%)",
                      WebkitMaskImage:
                        "linear-gradient(to bottom, rgba(0,0,0,0) 20%, rgba(0,0,0,1) 45%, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 75%)",
                    }}
                  />
                  {/* Progressive Blur Layer 3: High-range blur (12px to 20px) */}
                  <div
                    className="absolute inset-0"
                    style={{
                      backdropFilter: "blur(20px)",
                      WebkitBackdropFilter: "blur(20px)",
                      maskImage:
                        "linear-gradient(to bottom, rgba(0,0,0,0) 40%, rgba(0,0,0,1) 65%, rgba(0,0,0,1) 80%, rgba(0,0,0,0) 90%)",
                      WebkitMaskImage:
                        "linear-gradient(to bottom, rgba(0,0,0,0) 40%, rgba(0,0,0,1) 65%, rgba(0,0,0,1) 80%, rgba(0,0,0,0) 90%)",
                    }}
                  />
                  {/* Progressive Blur Layer 4: Full End Blur (30px) reaching bottom */}
                  <div
                    className="absolute inset-0"
                    style={{
                      backdropFilter: "blur(30px)",
                      WebkitBackdropFilter: "blur(30px)",
                      maskImage:
                        "linear-gradient(to bottom, rgba(0,0,0,0) 55%, rgba(0,0,0,1) 85%, rgba(0,0,0,1) 100%)",
                      WebkitMaskImage:
                        "linear-gradient(to bottom, rgba(0,0,0,0) 55%, rgba(0,0,0,1) 85%, rgba(0,0,0,1) 100%)",
                    }}
                  />
                  {/* Figma Linear Gradient */}
                  <div className="absolute inset-0 bg-linear-to-b from-black/0 to-black/50" />
                </div>

                {/* Right Side Content Overlays (One per job, animated with GSAP fade & slide) */}
                {jobs.map((job, idx) => (
                  <div
                    key={`content-${job.id}-${idx}`}
                    ref={(el) => {
                      contentRefs.current[idx] = el;
                    }}
                    className={`absolute inset-x-0 bottom-0 z-30 px-4 sm:px-6 pb-6 sm:pb-10 md:pb-12 pt-4 sm:pt-6 flex flex-col items-center text-center ${
                      idx === activeIndex
                        ? "pointer-events-auto"
                        : "pointer-events-none"
                    }`}
                    style={{
                      opacity: idx === 0 ? 1 : 0,
                      transform:
                        idx === 0 ? "translateY(0px)" : "translateY(22px)",
                    }}
                  >
                    {/* Category Box with Dot */}
                    <div className="border border-white px-5 py-2 sm:px-8 sm:py-3 flex items-center justify-center gap-2.5 sm:gap-3">
                      <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-white shrink-0" />
                      <span className="text-white text-xs sm:text-base md:text-[18px] font-jost font-normal">
                        {job.category}
                      </span>
                    </div>

                    {/* Location with Location SVG Pin */}
                    <div className="flex items-center justify-center gap-2 text-white/90 text-[11px] sm:text-xs font-jost font-normal mt-3 sm:mt-5">
                      <Image
                        src="/career/location.svg"
                        alt="Location pin"
                        width={9}
                        height={12}
                        className="w-2.5 h-3 object-contain"
                      />
                      <span>{job.location}</span>
                    </div>

                    {/* View Details Button */}
                    <button
                      type="button"
                      onClick={() => setSelectedJob(job)}
                      className="mt-4 sm:mt-6 group inline-flex items-center justify-center gap-2 text-white text-xs sm:text-[14px] uppercase font-jost font-medium cursor-pointer border-b border-secondary pb-2 sm:pb-2.5"
                    >
                      <span>VIEW DETAILS</span>
                      <span className="transition-transform duration-300 group-hover:translate-x-1">
                        <Image
                          src="/career/arrow-right-white.svg"
                          width={20}
                          height={20}
                          alt="arrow right icon"
                        />
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Job Details Modal */}
      <JobDetailsModal
        isOpen={Boolean(selectedJob)}
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
      />
    </section>
  );
}
