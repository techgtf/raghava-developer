"use client";

import React, { useEffect, useRef } from "react";
import { CommonHeading } from "@/website/types/CommonTypes";
import Form from "./Form";
import { registerGSAP, gsap, SplitText } from "@/website/utils/gsap";

export interface ContactFromProps {
  heading: CommonHeading;
  description: string;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
        duration: reduced ? 0 : 0.9,
        ease: "power3.out",
        clearProps: "transform",
      },
    );
    return;
  }

  if (Number(gsap.getProperty(line, "opacity")) === 0) return;
  gsap.killTweensOf(line);
  gsap.set(line, { transformOrigin: "right center" });
  gsap.to(line, {
    scaleX: 0,
    duration: reduced ? 0 : 0.7,
    ease: "power2.inOut",
    onComplete: () => {
      gsap.set(line, { autoAlpha: 0 });
    },
  });
}

/**
 * Turns every existing `.form-field` wrapper that contains an input / textarea /
 * select into an animatable field: removes its CSS bottom border and appends
 * the two underline spans. Wrappers without a control are treated as plain
 * rows (e.g. the submit button) and just fade up.
 */
function prepareFields(wrap: HTMLElement) {
  wrap.querySelectorAll<HTMLElement>(".form-field").forEach((el) => {
    if (el.hasAttribute("data-field") || el.hasAttribute("data-form-row")) {
      return;
    }

    const control = el.matches("input, textarea, select")
      ? null
      : el.querySelector<HTMLElement>("input, textarea, select");

    if (!control) {
      el.setAttribute("data-form-row", "");
      return;
    }

    el.setAttribute("data-field", "");
    control.setAttribute("data-field-content", "");

    // the static border is replaced by the animated line
    el.style.borderBottom = "0";
    control.style.borderBottom = "0";
    if (getComputedStyle(el).position === "static") {
      el.style.position = "relative";
    }

    const base = document.createElement("span");
    base.setAttribute("data-line", "");
    base.setAttribute("aria-hidden", "true");
    base.style.cssText =
      "position:absolute;left:0;bottom:0;width:100%;height:0;border-top:1px solid var(--color-secondary, #b08d57);pointer-events:none;";

    const focus = document.createElement("span");
    focus.setAttribute("data-focus-line", "");
    focus.setAttribute("aria-hidden", "true");
    focus.style.cssText =
      "position:absolute;left:0;bottom:0;width:100%;height:0;border-top:1px solid #252824;opacity:0;pointer-events:none;";

    el.append(base, focus);
  });
}

export default function ContactForm({
  heading,
  description,
}: ContactFromProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);

  /* ---------- focus line (delegated, so Form.tsx needs no handlers) ---------- */
  useEffect(() => {
    const wrap = formRef.current;
    if (!wrap) return;

    const handle = (e: FocusEvent, on: boolean) => {
      const field = (e.target as HTMLElement).closest?.("[data-field]");
      setFocusLine(field?.querySelector("[data-focus-line]"), on);
    };
    const onIn = (e: FocusEvent) => handle(e, true);
    const onOut = (e: FocusEvent) => handle(e, false);

    wrap.addEventListener("focusin", onIn);
    wrap.addEventListener("focusout", onOut);
    return () => {
      wrap.removeEventListener("focusin", onIn);
      wrap.removeEventListener("focusout", onOut);
    };
  }, []);

  /* ---------- scroll-in animations (each one independent) ---------- */
  useEffect(() => {
    registerGSAP();

    if (formRef.current) prepareFields(formRef.current);
    if (prefersReducedMotion()) return;

    let split: SplitText | null = null;
    const toggleActions = "play none none reverse";

    const ctx = gsap.context(() => {
      // 1. Description
      if (descRef.current) {
        gsap.from(descRef.current, {
          clipPath: "inset(0 0 100% 0)",
          duration: 1.5,
          ease: "power2.out",
          scrollTrigger: {
            trigger: descRef.current,
            start: "top 85%",
            toggleActions,
          },
        });
      }

      // 2. Heading characters
      const localSplit = SplitText.create(".contact-form-heading", {
        type: "words,chars",
      });
      split = localSplit;

      gsap.from(localSplit.chars, {
        x: () => gsap.utils.random(-200, 200),
        y: () => gsap.utils.random(-200, 200),
        opacity: 0,
        rotation: () => gsap.utils.random(-90, 90),
        stagger: 0.02,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: headingRef.current,
          start: "top 85%",
          toggleActions,
        },
      });

      // 3. Cursive word: smooth left → right clip-path wipe.
      // Non-negative inset() for Safari compatibility; padding on the element
      // gives swashes/descenders room inside its own box.
      gsap.fromTo(
        ".contact-form-heading-cursive",
        { clipPath: "inset(0% 100% 0% 0%)", x: -24 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          x: 0,
          duration: 1.8,
          ease: "power2.inOut",
          clearProps: "clipPath,webkitClipPath",
          scrollTrigger: {
            trigger: ".contact-form-heading-cursive",
            start: "top 90%",
            toggleActions: "play none none reverse",
          },
        },
      );

      if (formRef.current) {
        // 4. Form fields: content fades up while the underline draws left → right
        gsap.utils
          .toArray<HTMLElement>("[data-field]", formRef.current)
          .forEach((field) => {
            const content = gsap.utils.toArray<HTMLElement>(
              "[data-field-content]",
              field,
            );
            const lines = gsap.utils.toArray<HTMLElement>("[data-line]", field);

            gsap
              .timeline({
                scrollTrigger: {
                  trigger: field,
                  start: "top 92%",
                  toggleActions,
                },
              })
              .fromTo(
                content,
                { autoAlpha: 0, y: 22 },
                { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out" },
                0,
              )
              .fromTo(
                lines,
                { autoAlpha: 1, scaleX: 0, transformOrigin: "left center" },
                {
                  scaleX: 1,
                  duration: 1.6,
                  ease: "power2.inOut",
                  clearProps: "transform",
                },
                0.05,
              );
          });

        // 5. Other rows (submit button, etc.)
        gsap.utils
          .toArray<HTMLElement>("[data-form-row]", formRef.current)
          .forEach((row) => {
            gsap.from(row, {
              y: 24,
              opacity: 0,
              duration: 0.8,
              ease: "power2.out",
              scrollTrigger: {
                trigger: row,
                start: "top 92%",
                toggleActions,
              },
            });
          });
      }
    }, containerRef);

    return () => {
      split?.revert();
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pb-20 md:pb-24 lg:pb-32 pt-8 md:pt-16 lg:pt-18 overflow-hidden"
    >
      <div className="app-container app-container-small">
        <div className="flex flex-col md:flex-row lg:flex-row justify-between gap-12 md:gap-10 lg:gap-16 xl:gap-20">
          {/* Left Column: Description & Heading */}
          <div className="w-full md:w-[38%] lg:w-[32%] xl:w-[30%] flex flex-col justify-between space-y-12 md:space-y-0 lg:space-y-0">
            <p
              ref={descRef}
              className="font-jost tracking-[0.3px] text-sm sm:text-base text-[#252824]/80 leading-relaxed max-w-[340px]"
            >
              {description}
            </p>
            <div
              ref={headingRef}
              className="flex flex-col justify-center pl-10 md:pl-0 lg:pl-0 w-[80%] md:w-full lg:w-full text-left"
            >
              <h2 className="contact-form-heading font-ramillas text-3xl sm:text-4xl lg:text-[2.75rem] text-[#252824] tracking-wide uppercase leading-none font-normal text-left">
                {heading?.main || "YOUR NEXT"}
              </h2>
              <h2 className="contact-form-heading font-ramillas text-3xl sm:text-4xl lg:text-[2.75rem] text-[#252824] tracking-wide uppercase leading-none font-normal text-right pt-4 sm:pt-6">
                {heading?.sub || "CHAPTER"}
              </h2>
              <span className="contact-form-heading-cursive font-altesse text-6xl sm:text-7xl md:text-[6rem] lg:text-[8.5rem] text-secondary leading-none capitalize block text-left -mt-11 sm:-mt-[4.5rem] -mb-8 sm:-mb-10 py-8 sm:py-10 px-6 -mx-6">
                {heading?.cursive || "Begins"}
              </span>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div ref={formRef} className="w-full md:w-[56%] lg:w-[50%]">
            <Form />
          </div>
        </div>
      </div>
    </div>
  );
}
