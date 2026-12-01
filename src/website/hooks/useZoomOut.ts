"use client";

import { useEffect, useRef } from "react";
import { gsap, registerGSAP } from "@/website/utils/gsap";

export interface UseZoomOutOptions {
  /** Initial scale when animation begins. Defaults to 1.4 */
  initialScale?: number;
  /** Final scale when animation finishes. Defaults to 1.0 */
  finalScale?: number;
  /** ScrollTrigger start position. Defaults to "top bottom" */
  start?: string;
  /** ScrollTrigger end position. Defaults to "bottom top" */
  end?: string;
  /** ScrollTrigger scrub value. Defaults to true */
  scrub?: boolean | number;
  /** Easing function. Defaults to "none" for smooth linear scrub */
  ease?: string;
  /** Optional custom trigger ref */
  triggerRef?: React.RefObject<HTMLElement | null>;
  /** Optional custom target ref */
  targetRef?: React.RefObject<HTMLElement | null>;
  /** Transform origin. Defaults to "center center" */
  transformOrigin?: string;
}

export function useZoomOut<
  TContainer extends HTMLElement = HTMLElement,
  TTarget extends HTMLElement = HTMLElement,
>(options: UseZoomOutOptions = {}) {
  const {
    initialScale = 1.4,
    finalScale = 1,
    start = "top bottom",
    end = "bottom top",
    scrub = true,
    ease = "none",
    triggerRef: externalTriggerRef,
    targetRef: externalTargetRef,
    transformOrigin = "center center",
  } = options;

  const internalContainerRef = useRef<TContainer>(null);
  const internalTargetRef = useRef<TTarget>(null);

  const containerRef = externalTriggerRef || internalContainerRef;
  const targetRef = externalTargetRef || internalTargetRef;

  useEffect(() => {
    registerGSAP();

    const triggerEl = containerRef.current;
    const targetEl = targetRef.current;

    if (!triggerEl || !targetEl) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        targetEl,
        {
          scale: initialScale,
          transformOrigin,
          force3D: true,
        },
        {
          scale: finalScale,
          ease,
          force3D: true,
          scrollTrigger: {
            trigger: triggerEl,
            start,
            end,
            scrub,
            invalidateOnRefresh: true,
          },
        },
      );
    }, triggerEl);

    return () => {
      ctx.revert();
    };
  }, [
    initialScale,
    finalScale,
    start,
    end,
    scrub,
    ease,
    transformOrigin,
    containerRef,
    targetRef,
  ]);

  return {
    containerRef: containerRef as React.RefObject<TContainer>,
    imageRef: targetRef as React.RefObject<TTarget>,
    targetRef: targetRef as React.RefObject<TTarget>,
  };
}

export default useZoomOut;
