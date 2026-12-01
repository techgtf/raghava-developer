"use client";

import { useEffect, useRef } from "react";
import { gsap, registerGSAP } from "@/website/utils/gsap";

export type ClipPreset =
  | "inset-expand"
  | "inset-shrink"
  | "bottom-to-top"
  | "top-to-bottom"
  | "left-to-right"
  | "right-to-left"
  | "custom";

const presetClips: Record<
  Exclude<ClipPreset, "custom">,
  { initial: string; final: string }
> = {
  "inset-expand": {
    initial: "inset(12% 12% 12% 12%)",
    final: "inset(0% 0% 0% 0%)",
  },
  "inset-shrink": {
    initial: "inset(0% 0% 0% 0%)",
    final: "inset(12% 12% 12% 12%)",
  },
  "bottom-to-top": {
    initial: "inset(100% 0% 0% 0%)",
    final: "inset(0% 0% 0% 0%)",
  },
  "top-to-bottom": {
    initial: "inset(0% 0% 100% 0%)",
    final: "inset(0% 0% 0% 0%)",
  },
  "left-to-right": {
    initial: "inset(0% 100% 0% 0%)",
    final: "inset(0% 0% 0% 0%)",
  },
  "right-to-left": {
    initial: "inset(0% 0% 0% 100%)",
    final: "inset(0% 0% 0% 0%)",
  },
};

export interface UseClipOptions {
  /**
   * Predefined clip animation preset.
   * Options: 'inset-expand' | 'inset-shrink' | 'bottom-to-top' | 'top-to-bottom' | 'left-to-right' | 'right-to-left' | 'custom'
   * Defaults to 'inset-expand'
   */
  preset?: ClipPreset;
  /** Initial clip-path CSS value. Overrides preset if specified. */
  initialClip?: string;
  /** Final clip-path CSS value. Overrides preset if specified. */
  finalClip?: string;
  /** ScrollTrigger start position. Defaults to "top bottom" */
  start?: string;
  /** ScrollTrigger end position. Defaults to "bottom top" */
  end?: string;
  /** ScrollTrigger scrub value. Defaults to true */
  scrub?: boolean | number;
  /** Easing function. Defaults to "none" for smooth linear scrub */
  ease?: string;
  /** Whether to pin the trigger element during the scroll scrub. Defaults to false */
  pin?: boolean;
  /** Optional custom trigger ref */
  triggerRef?: React.RefObject<HTMLElement | null>;
  /** Optional custom target/clip ref */
  targetRef?: React.RefObject<HTMLElement | null>;
}

export function useClip<
  TContainer extends HTMLElement = HTMLElement,
  TTarget extends HTMLElement = HTMLElement,
>(options: UseClipOptions = {}) {
  const {
    preset = "inset-expand",
    initialClip,
    finalClip,
    start = "top bottom",
    end = "bottom top",
    scrub = true,
    ease = "none",
    pin = false,
    triggerRef: externalTriggerRef,
    targetRef: externalTargetRef,
  } = options;

  const internalContainerRef = useRef<TContainer>(null);
  const internalTargetRef = useRef<TTarget>(null);

  const containerRef = externalTriggerRef || internalContainerRef;
  const targetRef = externalTargetRef || internalTargetRef;

  const resolvedInitialClip =
    initialClip ??
    (preset !== "custom"
      ? presetClips[preset].initial
      : "inset(12% 12% 12% 12%)");

  const resolvedFinalClip =
    finalClip ??
    (preset !== "custom"
      ? presetClips[preset].final
      : "inset(0% 0% 0% 0%)");

  useEffect(() => {
    registerGSAP();

    const triggerEl = containerRef.current;
    const targetEl = targetRef.current;

    if (!triggerEl || !targetEl) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        targetEl,
        {
          clipPath: resolvedInitialClip,
          force3D: true,
        },
        {
          clipPath: resolvedFinalClip,
          ease,
          force3D: true,
          scrollTrigger: {
            trigger: triggerEl,
            start,
            end,
            scrub,
            pin,
            invalidateOnRefresh: true,
          },
        },
      );
    }, triggerEl);

    return () => {
      ctx.revert();
    };
  }, [
    resolvedInitialClip,
    resolvedFinalClip,
    start,
    end,
    scrub,
    ease,
    pin,
    containerRef,
    targetRef,
  ]);

  return {
    containerRef: containerRef as React.RefObject<TContainer>,
    clipRef: targetRef as React.RefObject<TTarget>,
    targetRef: targetRef as React.RefObject<TTarget>,
    elementRef: targetRef as React.RefObject<TTarget>,
  };
}

export const UseClip = useClip;

export default useClip;
