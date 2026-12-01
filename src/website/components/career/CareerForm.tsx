"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export interface CareerFormData {
  image: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
  };
  badge: {
    line1: string;
    line2: string;
    highlight: string;
  };
  positions?: string[];
}

export interface CareerFormProps {
  data?: CareerFormData;
  image?: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
  };
  badge?: {
    line1: string;
    line2: string;
    highlight: string;
  };
  positions?: string[];
  className?: string;
}


/* ---------- animation helpers ---------- */

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The "Ordinary"-style script wipe. Extra room on every side so swashes and
// descenders are never clipped mid-wipe.
const WIPE_FROM = "inset(-30% 100% -50% -10%)";
const WIPE_TO = "inset(-30% -30% -50% -10%)";

/**
 * Form fields: content fades up while its underline draws left → right.
 * Uses fromTo so it works both for the first scroll-in and when the form
 * re-mounts after "submit another application".
 */
function revealFields(tl: gsap.core.Timeline, container: Element, at: number) {
  gsap.utils
    .toArray<HTMLElement>("[data-field]", container)
    .forEach((field, i) => {
      const t = at + i * 0.14;
      const content = gsap.utils.toArray<HTMLElement>(
        "[data-field-content]",
        field,
      );
      const lines = gsap.utils.toArray<HTMLElement>("[data-line]", field);

      tl.fromTo(
        content,
        { autoAlpha: 0, y: 22 },
        { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out" },
        t,
      ).fromTo(
        lines,
        { autoAlpha: 1, scaleX: 0, transformOrigin: "left center" },
        {
          scaleX: 1,
          duration: 1.3,
          ease: "expo.inOut",
          clearProps: "transform",
        },
        t + 0.05,
      );
    });
}

/** Dark underline that wipes in on focus and out the other side on blur. */
function setFocusLine(line: Element | null | undefined, on: boolean) {
  if (!line) return;
  const reduced = prefersReducedMotion();

  if (on) {
    gsap.killTweensOf(line);
    gsap.fromTo(
      line,
      { autoAlpha: 1, scaleX: 0, transformOrigin: "left center" },
      {
        scaleX: 1,
        duration: reduced ? 0 : 0.7,
        ease: "expo.out",
        clearProps: "transform",
      },
    );
    return;
  }

  if (Number(gsap.getProperty(line, "opacity")) === 0) return; // already off
  gsap.killTweensOf(line);
  gsap.set(line, { transformOrigin: "right center" });
  gsap.to(line, {
    scaleX: 0,
    duration: reduced ? 0 : 0.5,
    ease: "expo.inOut",
    onComplete: () => {
      gsap.set(line, { autoAlpha: 0 });
    },
  });
}

/* ---------- component ---------- */

export default function CareerForm({
  data,
  image: imageProp,
  badge: badgeProp,
  positions: positionsProp,
  className = "",
}: CareerFormProps) {
  const image = data?.image ?? imageProp;
  const badge = data?.badge ?? badgeProp;
  const positions = useMemo(
    () =>
      data?.positions ?? positionsProp ?? [],
    [data?.positions, positionsProp],
  );

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    position: "",
    portfolio: "",
  });

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const root = useRef<HTMLElement>(null);
  const prevStatus = useRef<"idle" | "submitting" | "submitted">("idle");

  const [status, setStatus] = useState<"idle" | "submitting" | "submitted">(
    "idle",
  );

  /* ---------- scroll-in sequence (runs once) ---------- */
  useEffect(() => {
    const mm = gsap.matchMedia();

    // With "reduce motion" on, nothing here runs and the content is simply
    // shown (see the motion-safe class on <section>).
    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const el = root.current!;
        const $$ = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, el);

        // Elements are hidden by CSS to avoid a flash before hydration.
        gsap.set($$("[data-anim]"), { visibility: "visible" });

        /* LEFT: character rises out of the floor, badge wipes in */
        const left = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        });

        left
          .fromTo(
            $$("[data-image-mask]"),
            { clipPath: "inset(100% 0 0 0)" },
            {
              clipPath: "inset(0% 0 0 0)",
              duration: 1.6,
              ease: "power4.inOut",
              clearProps: "clipPath",
            },
            0,
          )
          .fromTo(
            $$("[data-image]"),
            { scale: 1.14, transformOrigin: "50% 100%" },
            { scale: 1, duration: 2.2, ease: "power3.out" },
            0,
          );

        // Mobile and desktop badges share the same choreography
        $$("[data-badge]").forEach((b) => {
          left
            .fromTo(
              b,
              { clipPath: "inset(0 100% 0 0)" },
              {
                clipPath: "inset(0 0% 0 0)",
                duration: 1.1,
                ease: "power3.inOut",
                clearProps: "clipPath",
              },
              0.8,
            )
            .fromTo(
              b.querySelectorAll("[data-b-line]"),
              { yPercent: 115 },
              { yPercent: 0, duration: 1, ease: "power4.out", stagger: 0.12 },
              1.15,
            )
            .fromTo(
              b.querySelector("[data-b-highlight]"),
              { clipPath: WIPE_FROM, x: -20 },
              { clipPath: WIPE_TO, x: 0, duration: 1.3, ease: "power2.inOut" },
              1.5,
            );
        });

        /* RIGHT: fields cascade in on their own trigger (matters on mobile,
           where the form sits far below the image) */
        const right = gsap.timeline({
          scrollTrigger: {
            trigger: "[data-form-col]",
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        });
        revealFields(right, el, 0);
      },
      root,
    );

    return () => mm.revert();
  }, []);

  /* ---------- state-change moments: submitted / reset ---------- */
  useEffect(() => {
    const prev = prevStatus.current;
    prevStatus.current = status;
    const el = root.current;
    if (!el || prefersReducedMotion()) return;

    let tl: gsap.core.Timeline | undefined;

    if (status === "submitted") {
      const $ = (sel: string) => el.querySelector(sel);
      tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        $("[data-thanks]"),
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 0.9 },
        0,
      )
        .fromTo(
          $("[data-thanks-title]"),
          { autoAlpha: 1, clipPath: WIPE_FROM, x: -16 },
          {
            clipPath: WIPE_TO,
            x: 0,
            duration: 1.1,
            ease: "power2.inOut",
          },
          0.2,
        )
        .fromTo(
          $("[data-thanks-body]"),
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.8 },
          0.55,
        )
        .fromTo(
          $("[data-thanks-action]"),
          { autoAlpha: 0, y: 10 },
          { autoAlpha: 1, y: 0, duration: 0.8 },
          0.75,
        );
    } else if (status === "idle" && prev === "submitted") {
      // Form re-mounted after "submit another application"
      tl = gsap.timeline();
      revealFields(tl, el, 0.1);
    }

    // kill (not revert): reverting would strip the inline styles and let the
    // CSS hide the elements again.
    return () => {
      tl?.kill();
    };
  }, [status]);

  /* ---------- dropdown: open animation + focus line ---------- */
  useEffect(() => {
    setFocusLine(
      dropdownRef.current?.querySelector("[data-focus-line]"),
      isDropdownOpen,
    );

    const menu = menuRef.current;
    if (!isDropdownOpen || !menu || prefersReducedMotion()) return;

    const tl = gsap.timeline();
    tl.fromTo(
      menu,
      { autoAlpha: 0, y: -6, clipPath: "inset(0 0 100% 0)" },
      {
        autoAlpha: 1,
        y: 0,
        clipPath: "inset(0 0 0% 0)",
        duration: 0.55,
        ease: "power3.out",
        clearProps: "clipPath",
      },
      0,
    ).fromTo(
      Array.from(menu.children),
      { autoAlpha: 0, x: -10 },
      { autoAlpha: 1, x: 0, duration: 0.45, ease: "power2.out", stagger: 0.04 },
      0.08,
    );

    return () => {
      tl.kill();
    };
  }, [isDropdownOpen]);

  /* ---------- original behaviour ---------- */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleSelectJob = (event: Event) => {
      const customEvent = event as CustomEvent<{ position?: string }>;
      const positionName = customEvent.detail?.position;
      if (!positionName) return;

      const matched =
        positions.find((p) => p.toLowerCase() === positionName.toLowerCase()) ||
        positionName;

      setFormData((prev) => ({
        ...prev,
        position: matched,
      }));
    };

    window.addEventListener("raghava:select-job", handleSelectJob);
    return () => {
      window.removeEventListener("raghava:select-job", handleSelectJob);
    };
  }, [positions]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("submitting");

    // Simulate submission
    setTimeout(() => {
      const form = formRef.current;
      if (!form || prefersReducedMotion()) {
        setStatus("submitted");
        return;
      }
      // Form lifts away, then the thank-you card takes its place
      gsap.to(form, {
        autoAlpha: 0,
        y: -14,
        duration: 0.45,
        ease: "power2.in",
        onComplete: () => setStatus("submitted"),
      });
    }, 800);
  };

  const handleReset = () => {
    setFormData({
      name: "",
      email: "",
      position: "",
      portfolio: "",
    });
    setStatus("idle");
  };

  const fieldFocus = {
    onFocus: (e: React.FocusEvent<HTMLElement>) =>
      setFocusLine(
        e.currentTarget.parentElement?.querySelector("[data-focus-line]"),
        true,
      ),
    onBlur: (e: React.FocusEvent<HTMLElement>) =>
      setFocusLine(
        e.currentTarget.parentElement?.querySelector("[data-focus-line]"),
        false,
      ),
  };

  // Underlines are spans (not CSS borders) so GSAP can draw them.
  const baseLine = (
    <span
      data-anim
      data-line
      aria-hidden="true"
      className="pointer-events-none absolute left-0 bottom-0 h-0 w-full border-t border-secondary"
    />
  );

  const focusLine = (
    <span
      data-focus-line
      aria-hidden="true"
      className="pointer-events-none absolute left-0 bottom-0 h-0 w-full border-t border-[#252824] opacity-0"
    />
  );

  return (
    <section
      ref={root}
      id="career-form"
      // Animated elements are pre-hidden only when motion is allowed, so
      // there's no flash before GSAP takes over. Reduced-motion users just
      // see the content.
      className={`relative w-full bg-[#F5F0E7] text-[#252824] overflow-hidden sm:pt-20 md:pt-4 lg:pt-28 xl:pt-32 pb-0 motion-safe:**:data-anim:invisible ${className}`.trim()}
    >
      <div className="app-container">
        <div className="flex flex-col lg:flex-row items-center lg:items-end justify-between gap-8 xl:gap-14">
          {/* ================= LEFT COLUMN: Character & Badge ================= */}
          <div className="relative w-full lg:w-[54%] xl:w-[52%] flex flex-col items-center sm:items-start self-end md:order-last lg:order-none">
            {/* Mobile Badge (< sm) */}
            <div className="block sm:hidden mb-6 w-full max-w-[250px] lg:max-w-[320px]">
              <div
                data-anim
                data-badge
                className="border border-secondary rounded-[28px] px-6 py-5 bg-[#F5F0E7]/80 backdrop-blur-xs"
              >
                <div className="flex flex-col">
                  <div className="overflow-hidden">
                    <span
                      data-anim
                      data-b-line
                      className="block font-ramillas text-xs uppercase tracking-[0.08em] text-[#252824] font-normal leading-tight"
                    >
                      {badge?.line1}
                    </span>
                  </div>
                  <div className="overflow-hidden mt-1">
                    <span
                      data-anim
                      data-b-line
                      className="block font-ramillas text-xs uppercase tracking-[0.08em] text-[#252824] font-normal text-right pr-1"
                    >
                      {badge?.line2}
                    </span>
                  </div>
                </div>
                <div className="-mt-3 -ml-1">
                  <span
                    data-anim
                    data-b-highlight
                    className="font-altesse text-5xl text-secondary font-normal select-none leading-none block"
                  >
                    {badge?.highlight}
                  </span>
                </div>
              </div>
            </div>

            {/* Illustration and Desktop Floating Badge Container */}
            <div className="relative w-full flex justify-center sm:justify-start">
              {/* Character Illustration Wrapper - comes right to the end of the section */}
              <div className="relative w-[280px] sm:w-[350px] md:w-[400px] lg:w-[430px] shrink-0">
                {/* Mask: the character rises out of the section floor */}
                <div data-anim data-image-mask>
                  <Image
                    data-image
                    src={image?.src ?? ""}
                    alt={image?.alt ?? ""}
                    width={image?.width || 1180}
                    height={image?.height || 1333}
                    className="w-full h-auto object-contain object-bottom block pointer-events-none select-none align-bottom"
                    priority
                  />
                </div>

                {/* Desktop / Tablet Floating Badge (>= sm) - Anchored relative to the character */}
                <div className="hidden sm:block absolute top-4 sm:top-6 md:top-[-5%] left-[90%] md:left-[85%] lg:left-[90%] z-10 pointer-events-none">
                  <div
                    data-anim
                    data-badge
                    className="border border-secondary rounded-[28px] sm:rounded-[35px] px-6 py-5 sm:px-8 sm:py-6 min-w-[320px] bg-[#F5F0E7]/60 backdrop-blur-xs shadow-xs"
                  >
                    <div className="flex flex-col">
                      <div className="overflow-hidden">
                        <span
                          data-anim
                          data-b-line
                          className="block font-ramillas text-xs sm:text-sm md:text-[20px] uppercase text-[#252824] font-normal"
                        >
                          {badge?.line1}
                        </span>
                      </div>
                      <div className="overflow-hidden mt-1">
                        <span
                          data-anim
                          data-b-line
                          className="block font-ramillas text-xs sm:text-sm md:text-[20px] uppercase text-[#252824] font-normal text-right pr-12"
                        >
                          {badge?.line2}
                        </span>
                      </div>
                    </div>
                    <div className="-mt-3 sm:-mt-6 -ml-2">
                      <span
                        data-anim
                        data-b-highlight
                        className="font-altesse text-4xl sm:text-5xl md:text-[58px] xl:text-[60px] text-secondary font-normal select-none leading-none block"
                      >
                        {badge?.highlight}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: Form ================= */}
          <div
            data-form-col
            className="w-full lg:w-[44%] xl:w-[42%] max-w-[560px] md:max-w-[640px] lg:max-w-[560px] md:order-first lg:order-none pb-14 sm:pb-18 md:pb-8 lg:pb-24 xl:pb-28"
          >
            {status === "submitted" ? (
              <div
                data-anim
                data-thanks
                className="border border-secondary/40 bg-secondary/5 rounded-2xl p-8 sm:p-10 space-y-4"
              >
                <span
                  data-anim
                  data-thanks-title
                  className="font-altesse text-4xl sm:text-5xl text-secondary block"
                >
                  Thank You
                </span>
                <p
                  data-anim
                  data-thanks-body
                  className="font-jost text-sm sm:text-base text-[#252824] leading-relaxed"
                >
                  Your profile has been received. Our team will review your
                  experience and reach out if your background matches our
                  upcoming opportunities.
                </p>
                <div data-anim data-thanks-action className="pt-4">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="group inline-flex items-center gap-3 pb-1 border-b border-secondary hover:border-[#252824] transition-colors cursor-pointer"
                  >
                    <span className="font-jost text-xs uppercase text-[#252824] group-hover:text-secondary transition-colors">
                      SUBMIT ANOTHER APPLICATION
                    </span>
                    <Image
                      src="/career/arrow-right-dark.svg"
                      alt=""
                      width={16}
                      height={16}
                      className="w-4 h-4 object-contain transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </button>
                </div>
              </div>
            ) : (
              <form
                ref={formRef}
                onSubmit={handleSubmit}
                className="space-y-8 sm:space-y-10 lg:space-y-11"
              >
                {/* 1. NAME */}
                <div data-field className="relative">
                  <input
                    data-anim
                    data-field-content
                    type="text"
                    id="career-name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="NAME *"
                    className="w-full bg-transparent pb-4 tracking-[1px] text-xs sm:text-[13px] uppercase text-[#252824] placeholder:text-[#252824] font-medium font-jost focus:outline-none transition-colors"
                    {...fieldFocus}
                  />
                  {baseLine}
                  {focusLine}
                </div>

                {/* 2. EMAIL ADDRESS */}
                <div data-field className="relative">
                  <input
                    data-anim
                    data-field-content
                    type="email"
                    id="career-email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="EMAIL ADDRESS *"
                    className="w-full bg-transparent pb-4 tracking-[1px] text-xs sm:text-[13px] uppercase text-[#252824] placeholder:text-[#252824] font-medium font-jost focus:outline-none transition-colors"
                    {...fieldFocus}
                  />
                  {baseLine}
                  {focusLine}
                </div>

                {/* 3. POSITION OF INTEREST */}
                <div data-field ref={dropdownRef} className="relative">
                  <button
                    data-anim
                    data-field-content
                    type="button"
                    onClick={() => setIsDropdownOpen((prev) => !prev)}
                    className="w-full flex items-center justify-between pb-4 tracking-[1px] text-left cursor-pointer focus:outline-none"
                  >
                    <span className="font-jost text-xs sm:text-[13px] uppercase text-[#252824] font-medium">
                      {formData.position || "POSITION OF INTEREST *"}
                    </span>
                    <span
                      className={`text-[#252824] text-[9px] transition-transform duration-200 select-none ${
                        isDropdownOpen ? "rotate-180" : ""
                      }`}
                    >
                      ▼
                    </span>
                  </button>
                  {baseLine}
                  {focusLine}

                  {/* Custom Dropdown (No native OS select padding or blue styling) */}
                  {isDropdownOpen && (
                    <div
                      ref={menuRef}
                      data-anim
                      className="absolute top-full left-0 w-full z-40 mt-1 bg-[#F5F0E7] border border-secondary py-1 max-h-60 overflow-y-auto"
                    >
                      {positions.map((pos) => (
                        <button
                          key={pos}
                          type="button"
                          onClick={() => {
                            setFormData((prev) => ({ ...prev, position: pos }));
                            setIsDropdownOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2 text-xs sm:text-[13px] font-jost uppercase tracking-[1px] font-medium transition-colors cursor-pointer ${
                            formData.position === pos
                              ? "bg-secondary/20 text-[#252824]"
                              : "text-[#252824] hover:bg-secondary/10 hover:text-secondary"
                          }`}
                        >
                          {pos}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* 4. PORTFOLIO / LINKEDIN */}
                <div data-field className="relative">
                  <input
                    data-anim
                    data-field-content
                    type="url"
                    id="career-portfolio"
                    name="portfolio"
                    value={formData.portfolio}
                    onChange={handleChange}
                    placeholder="PORTFOLIO / LINKEDIN"
                    className="w-full bg-transparent pb-4 tracking-[1px] text-xs sm:text-[13px] uppercase text-[#252824] placeholder:text-[#252824] font-medium font-jost focus:outline-none transition-colors"
                    {...fieldFocus}
                  />
                  {baseLine}
                  {focusLine}
                </div>

                {/* 5. SUBMIT BUTTON */}
                <div
                  data-field
                  className="pt-4 sm:pt-6 flex justify-center items-center md:block"
                >
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="group relative inline-flex items-center gap-3 pb-4 tracking-[1px] transition-all duration-300 cursor-pointer disabled:opacity-50"
                  >
                    <span
                      data-anim
                      data-field-content
                      className="font-jost text-xs sm:text-[13px] font-medium uppercase text-[#252824] group-hover:text-secondary transition-colors"
                    >
                      {status === "submitting"
                        ? "SUBMITTING..."
                        : "SUBMIT MY PROFILE"}
                    </span>
                    <Image
                      data-anim
                      data-field-content
                      src="/career/arrow-right-dark.svg"
                      alt=""
                      width={16}
                      height={16}
                      className="w-4 h-4 object-contain transition-transform duration-300 group-hover:translate-x-1"
                    />
                    <span
                      data-anim
                      data-line
                      aria-hidden="true"
                      className="pointer-events-none absolute left-0 bottom-0 h-px w-full bg-secondary group-hover:bg-[#252824] transition-colors duration-300"
                    />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
