"use client";

import { useState, useRef } from "react";
import { useLenis } from "lenis/react";

export type ScrollDirection = "up" | "down";

export interface UseScrollDirectionOptions {
  initialDirection?: ScrollDirection;
  threshold?: number;
  onDirectionChange?: (direction: ScrollDirection) => void;
}

/**
 * Re-usable hook for tracking scroll direction ("up" | "down").
 * Uses Lenis directly to detect direction changes on the very first frame
 * with zero unnecessary listeners or calculations.
 *
 * @example
 * // 1. State-based usage
 * const { direction, isDown, isUp } = useScrollDirection();
 *
 * @example
 * // 2. Callback-based usage (e.g. for direct GSAP animations without re-renders)
 * useScrollDirection((dir) => {
 *   gsap.to(logoRef.current, { y: dir === "down" ? -50 : 0 });
 * });
 */
export function useScrollDirection(
  optionsOrCallback?: UseScrollDirectionOptions | ((direction: ScrollDirection) => void)
) {
  const options =
    typeof optionsOrCallback === "function"
      ? { onDirectionChange: optionsOrCallback }
      : optionsOrCallback;

  const initial = options?.initialDirection ?? "down";
  const [direction, setDirection] = useState<ScrollDirection>(initial);
  const prevDirRef = useRef<ScrollDirection>(initial);
  const callbackRef = useRef(options?.onDirectionChange);
  callbackRef.current = options?.onDirectionChange;

  useLenis((lenis) => {
    // lenis.direction: 1 = down, -1 = up, 0 = stopped
    if (lenis.direction === 0) return;

    if (options?.threshold && Math.abs(lenis.velocity) < options.threshold) {
      return;
    }

    const nextDir: ScrollDirection = lenis.direction === -1 ? "up" : "down";

    if (nextDir !== prevDirRef.current) {
      prevDirRef.current = nextDir;
      setDirection(nextDir);
      callbackRef.current?.(nextDir);
    }
  });

  return {
    direction,
    isDown: direction === "down",
    isUp: direction === "up",
  };
}

export default useScrollDirection;

