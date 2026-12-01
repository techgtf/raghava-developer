"use client";

import { contactSchema } from "@/website/schemas/contactSchema";
import { validateForm } from "@/website/utils/validateForm";
import { gsap } from "@/website/utils/gsap";
import Image from "next/image";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { startLenis, stopLenis } from "@/website/components/SmoothScroll";

/**
 * Responsive layout
 * - below `lg`: a normal scrolling layout (single column card, no characters).
 * - `lg` and up: a "stage" that covers the viewport and keeps the artwork's
 *   proportions. Everything inside it is positioned in % / cqw units of the
 *   stage, so there are no fixed pixel coordinates and no JS scaling.
 */

const GOLD = "#BC9450";
const YELLOW = "#FFB537";

const initialValues = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  message: "",
  consent: true,
};

const fieldClass =
  "block h-full w-full rounded-none border-0 bg-transparent pb-2 font-jost text-xs uppercase tracking-[2px] text-[#E2E2E2] placeholder:text-[#E2E2E2] focus:outline-none lg:pb-[0.7cqw] lg:text-[0.833cqw]";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Light underline that wipes in on focus and out the other side on blur. */
function setFocusLine(line: Element | null | undefined, on: boolean) {
  if (!line) return;
  gsap.killTweensOf(line);

  if (on) {
    gsap.fromTo(
      line,
      { autoAlpha: 1, scaleX: 0, transformOrigin: "left center" },
      { scaleX: 1, duration: 0.9, ease: "power3.out" },
    );
    return;
  }

  if (Number(gsap.getProperty(line, "opacity")) === 0) return;
  gsap.set(line, { transformOrigin: "right center" });
  gsap.to(line, {
    scaleX: 0,
    duration: 0.7,
    ease: "power2.inOut",
    onComplete: () => {
      gsap.set(line, { autoAlpha: 0 });
    },
  });
}

/** Field wrapper: content + resting underline + animated focus underline. */
const Field = ({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) => (
  <div data-field className={`relative w-full lg:absolute ${className}`}>
    <div data-field-content className="h-full w-full">
      {children}
    </div>
    <span
      data-line
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-0 h-0 w-full border-t border-[#BDBDBD]/60"
    />
    <span
      data-focus-line
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-0 h-0 w-full border-t border-[#E2E2E2] opacity-0"
    />
  </div>
);

const focusTarget = (e: React.FocusEvent) =>
  (e.target as HTMLElement)
    .closest("[data-field]")
    ?.querySelector("[data-focus-line]");

/**
 * Card border: four gradient strokes that grow from the middle of each side
 * toward the top / bottom centre. Drawn from the measured card size, so it fits
 * any card size without fixed numbers.
 */
const CardBorder = () => {
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 720, h: 480 });

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width && height) setSize({ w: width, h: height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { w, h } = size;
  const a = 0.75;
  const b = w - a;
  const c = h - a;
  const m = h / 2;
  const r = Math.min(w * 0.0555, h / 4);
  const paths = [
    `M${a} ${m}V${a + r}A${r} ${r} 0 0 1 ${a + r} ${a}H${w / 2}`,
    `M${a} ${m}V${c - r}A${r} ${r} 0 0 0 ${a + r} ${c}H${w / 2}`,
    `M${b} ${m}V${a + r}A${r} ${r} 0 0 0 ${b - r} ${a}H${w / 2}`,
    `M${b} ${m}V${c - r}A${r} ${r} 0 0 1 ${b - r} ${c}H${w / 2}`,
  ];

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 lg:inset-auto lg:left-[25%] lg:top-[18.6%] lg:h-[59.85%] lg:w-[50.07%]"
    >
      <svg
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        className="absolute inset-0 overflow-visible"
      >
        <defs>
          <linearGradient
            id="popupBorder"
            gradientUnits="userSpaceOnUse"
            x1={w}
            y1="0"
            x2="0"
            y2="0"
          >
            <stop offset="0.0065" stopColor="#C58B31" />
            <stop offset="0.4896" stopColor="#0D2821" stopOpacity="0" />
            <stop offset="1.0065" stopColor="#C58B31" />
          </linearGradient>
        </defs>
        {paths.map((d) => (
          <path
            key={d}
            data-pop="border"
            d={d}
            pathLength={1}
            strokeDasharray={1}
            fill="none"
            stroke="url(#popupBorder)"
            strokeWidth="1.5"
          />
        ))}
      </svg>
    </div>
  );
};

export const openPopup = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("open-popup"));
  }
};

const Popup = () => {
  const [mounted, setMounted] = useState(false);
  const [values, setValues] = useState(initialValues);
  const rootRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  // Closing = play the opening timeline in reverse, then unmount.
  const close = () => {
    const tl = tlRef.current;
    if (!tl || prefersReducedMotion()) {
      tlRef.current = null;
      setMounted(false);
      return;
    }
    tl.eventCallback("onReverseComplete", () => {
      tlRef.current = null;
      setMounted(false);
    });
    tl.timeScale(1.6).reverse();
  };

  useEffect(() => {
    const show = () => {
      if (tlRef.current) {
        tlRef.current.timeScale(1).play();
      }
      setMounted(true);
    };
    window.addEventListener("open-popup", show);
    return () => {
      window.removeEventListener("open-popup", show);
    };
  }, []);

  useEffect(() => {
    if (!mounted) return;
    // lock the page behind the popup (native + Lenis smooth scroll)
    const html = document.documentElement;
    const prevBody = document.body.style.overflow;
    const prevHtml = html.style.overflow;
    document.body.style.overflow = "hidden";
    html.style.overflow = "hidden";
    stopLenis();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevBody;
      html.style.overflow = prevHtml;
      startLenis();
      window.removeEventListener("keydown", onKey);
    };
  }, [mounted]);

  // Opening timeline
  useLayoutEffect(() => {
    if (!mounted || !rootRef.current) return;
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tlRef.current = tl;

      tl.fromTo(
        rootRef.current,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.9, ease: "power2.out" },
        0,
      )
        .fromTo(
          "[data-pop=bg]",
          { scale: 1.3 },
          { scale: 1, duration: 2, ease: "power2.out" },
          0,
        )
        // card border grows from the middle of each side
        .fromTo(
          "[data-pop=border]",
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 2.6, ease: "power1.inOut" },
          0.3,
        )
        .fromTo(
          "[data-pop=logo]",
          { autoAlpha: 0, y: -24 },
          { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out" },
          0.5,
        )
        .fromTo(
          "[data-pop=close]",
          { autoAlpha: 0, scale: 0.6, rotate: -90 },
          {
            autoAlpha: 1,
            scale: 1,
            rotate: 0,
            duration: 0.8,
            ease: "back.out(1.6)",
          },
          0.7,
        )
        .fromTo(
          "[data-pop=horse]",
          { autoAlpha: 0, x: -140 },
          { autoAlpha: 1, x: 0, duration: 1.2, ease: "power3.out" },
          0.35,
        )
        .fromTo(
          "[data-pop=elephant]",
          { autoAlpha: 0, x: 140 },
          { autoAlpha: 1, x: 0, duration: 1.2, ease: "power3.out" },
          0.45,
        )
        .fromTo(
          "[data-pop=bird]",
          { autoAlpha: 0, y: 90 },
          { autoAlpha: 1, y: 0, duration: 1.2, ease: "power3.out" },
          0.55,
        )
        // fields: content fades up while the underline draws left -> right
        .fromTo(
          "[data-field-content]",
          { autoAlpha: 0, y: 22 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.08,
          },
          0.75,
        )
        .fromTo(
          "[data-line]",
          { autoAlpha: 1, scaleX: 0, transformOrigin: "left center" },
          { scaleX: 1, duration: 1.4, ease: "power2.inOut", stagger: 0.08 },
          0.8,
        )
        .fromTo(
          "[data-pop=row]",
          { autoAlpha: 0, y: 24 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.8,
            ease: "power2.out",
            stagger: 0.1,
          },
          1.2,
        );
    }, rootRef);

    return () => {
      ctx.revert();
      tlRef.current = null;
    };
  }, [mounted]);

  if (!mounted) return null;

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setValues((p) => ({ ...p, [e.target.name]: e.target.value }));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateForm(contactSchema, values);
    if (!result.success) {
      toast.error(Object.values(result.errors || {})[0] as string);
      return;
    }
    setValues(initialValues);
    toast.success("Thank you! We will get back to you shortly.");
    close();
  };

  return (
    <div
      ref={rootRef}
      data-lenis-prevent
      className="fixed inset-0 z-[9999] overflow-y-auto overscroll-contain overflow-x-hidden bg-[#06201a] lg:overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Enquiry form"
    >
      {/* Stage: scrolling column on mobile, proportional canvas on desktop */}
      <div className="relative flex min-h-full items-center justify-center px-4 py-[clamp(3.5rem,9svh,5rem)] lg:absolute lg:left-1/2 lg:top-1/2 lg:block lg:min-h-0 lg:w-[max(100vw,calc(100svh*1440/812))] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:p-0 lg:[aspect-ratio:1440/812] lg:[container-type:size]">
        {/* Close (always above everything) */}
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          data-pop="close"
          style={{ cursor: "pointer" }}
          className="fixed right-4 top-4 z-20 flex h-9 w-10 cursor-pointer items-center justify-center rounded-lg border-[0.6px] border-[#FFB537] text-[#FFB537] lg:absolute lg:right-auto lg:left-[76.94%] lg:top-[18.84%] lg:h-[4.43%] lg:w-[2.78%]"
        >
          <svg
            viewBox="0 0 12 12"
            fill="none"
            className="pointer-events-none h-3 w-3 lg:h-[30%] lg:w-[30%]"
          >
            <path
              d="M1 1l10 10M11 1L1 11"
              stroke={YELLOW}
              strokeWidth="1"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {/* Background + characters */}
        <Image
          src="/popup/bg-popup.webp"
          data-pop="bg"
          alt=""
          width={1440}
          height={812}
          priority
          className="absolute inset-0 h-full w-full max-w-none select-none object-cover"
        />
        <Image
          src="/popup/animals.webp"
          data-pop="horse"
          style={{ zIndex: 10, pointerEvents: "none" }}
          alt=""
          width={556}
          height={812}
          priority
          className="absolute left-0 top-0 h-full w-[38.61%] max-w-none select-none max-lg:hidden"
        />
        <Image
          src="/popup/bird.webp"
          data-pop="bird"
          alt=""
          width={489}
          height={453}
          priority
          className="absolute left-[58.06%] top-[42.49%] h-auto w-[33.96%] max-w-none select-none max-lg:hidden"
          style={{ zIndex: 10, pointerEvents: "none" }}
        />
        <Image
          src="/popup/elephant.webp"
          data-pop="elephant"
          alt=""
          width={375}
          height={591}
          priority
          className="absolute left-[72.99%] top-[23.4%] h-auto w-[26.04%] max-w-none select-none max-lg:hidden"
          style={{ zIndex: 9, pointerEvents: "none" }}
        />

        {/* Card: bordered box on mobile, transparent wrapper on desktop */}
        <div className="relative w-full max-w-[34rem] px-5 pb-[clamp(1.5rem,4svh,2.5rem)] pt-[clamp(3.5rem,10svh,6rem)] sm:px-6 lg:contents">
          <CardBorder />

          {/* Logo */}
          <Image
            src="/popup/logo.svg"
            data-pop="logo"
            alt="Raghava"
            width={127}
            height={77}
            className="absolute inset-x-0 -top-8 mx-auto h-auto w-24 max-w-none lg:inset-x-auto lg:left-[45.59%] lg:top-[12.56%] lg:mx-0 lg:w-[8.82%]"
          />

          {/* Form */}
          <form
            onSubmit={onSubmit}
            noValidate
            onFocus={(e) => setFocusLine(focusTarget(e), true)}
            onBlur={(e) => setFocusLine(focusTarget(e), false)}
            className="flex flex-col gap-[clamp(1rem,2.8svh,1.75rem)] lg:contents"
          >
            <div className="grid grid-cols-1 gap-y-[clamp(1rem,2.8svh,1.75rem)] sm:grid-cols-2 sm:gap-x-8 lg:contents">
              <Field className="h-8 lg:left-[31.53%] lg:top-[33.37%] lg:h-[4.19%] lg:w-[16.46%]">
                <input
                  name="firstName"
                  value={values.firstName}
                  onChange={onChange}
                  placeholder="FIRST NAME*"
                  aria-label="First name"
                  className={fieldClass}
                />
              </Field>
              <Field className="h-8 lg:left-[52.01%] lg:top-[33.37%] lg:h-[4.19%] lg:w-[16.53%]">
                <input
                  name="lastName"
                  value={values.lastName}
                  onChange={onChange}
                  placeholder="LAST NAME*"
                  aria-label="Last name"
                  className={fieldClass}
                />
              </Field>
              <Field className="h-8 lg:left-[31.53%] lg:top-[42.98%] lg:h-[4.19%] lg:w-[16.46%]">
                <input
                  name="phone"
                  value={values.phone}
                  onChange={onChange}
                  placeholder="PHONE NUMBER*"
                  aria-label="Phone number"
                  inputMode="tel"
                  className={fieldClass}
                />
              </Field>
              <Field className="h-8 lg:left-[52.01%] lg:top-[42.98%] lg:h-[4.19%] lg:w-[16.53%]">
                <input
                  name="email"
                  value={values.email}
                  onChange={onChange}
                  placeholder="EMAIL ADDRESS*"
                  aria-label="Email address"
                  type="email"
                  className={fieldClass}
                />
              </Field>
            </div>
            <Field className="h-[clamp(3.5rem,9svh,5rem)] lg:left-[31.53%] lg:top-[52.46%] lg:h-[9.48%] lg:w-[37.01%]">
              <textarea
                name="message"
                value={values.message}
                onChange={onChange}
                placeholder="MESSAGE"
                aria-label="Message"
                rows={1}
                className={`${fieldClass} resize-none`}
              />
            </Field>

            {/* Consent */}
            <label
              data-pop="row"
              className="flex cursor-pointer items-start gap-3 lg:absolute lg:left-[31.39%] lg:top-[66.38%] lg:w-[36.11%] lg:gap-[0.97cqw]"
            >
              <input
                type="checkbox"
                checked={values.consent}
                onChange={(e) =>
                  setValues((p) => ({ ...p, consent: e.target.checked }))
                }
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className="mt-[3px] flex h-[14px] w-[14px] lg:mt-[calc((1.18cqw-14px)/2+1.5px)] min-h-[14px] min-w-[14px] shrink-0 items-center justify-center rounded-none border transition-all duration-300 ease-out hover:shadow-[0_0_8px_rgba(188,148,80,0.7)]"
                style={{
                  background: values.consent ? GOLD : "transparent",
                  borderColor: GOLD,
                }}
              >
                <svg
                  viewBox="0 0 9 7"
                  fill="none"
                  className="block h-auto w-[65%] shrink-0"
                >
                  <path
                    d="M1 3.5L3.2 5.7 8 1"
                    stroke="#0D2821"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      strokeDasharray: 12,
                      strokeDashoffset: values.consent ? 0 : 12,
                      transition: "stroke-dashoffset 300ms ease-out 80ms",
                    }}
                  />
                </svg>
              </span>
              <span className="font-jost text-[11px] leading-normal lg:leading-4.5 tracking-[1px] font-light text-[#E2E2E2]">
                I authorize Raghava Projects and its representatives to Call,
                SMS, Email or WhatsApp me about its updates and notifications.
                This consent overrides any registration for DND / NDNC.
              </span>
            </label>

            {/* Submit + glow */}
            <div
              data-pop="row"
              className="group relative mx-auto mt-1 h-10 w-44 lg:absolute lg:left-[44.58%] lg:top-[75.74%] lg:mx-0 lg:mt-0 lg:h-[5.05%] lg:w-[10.9%]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-[87.8%] h-[19.5%] w-full rounded-[50%] bg-[#FFB537] opacity-80 blur-[22px] transition-all duration-300 ease-out group-hover:scale-x-[1.12] group-hover:scale-y-[1.6] group-hover:opacity-100 lg:blur-[1.53cqw]"
              />
              <button
                type="submit"
                className="relative h-full w-full cursor-pointer rounded-full bg-[#FFB537] font-jost text-xs font-medium uppercase tracking-[1px] text-primary transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#FFC25C] hover:tracking-[0.15em] hover:shadow-[0_6px_18px_rgba(255,181,55,0.45)] active:translate-y-0 active:scale-[0.97] lg:text-[0.833cqw]"
              >
                Submit Now
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Popup;
