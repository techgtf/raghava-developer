"use client";

import { ReactNode, useEffect } from "react";
import { usePathname } from "next/navigation";
import { ReactLenis, useLenis } from "lenis/react";
import type Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/website/utils/gsap";
import "lenis/dist/lenis.css";

declare global {
  interface Window {
    lenisInstance?: Lenis;
  }
}

export let lenis: Lenis | null = null;
let isScrollLocked = false;

export const stopLenis = () => {
  isScrollLocked = true;
  lenis?.stop();
  if (typeof window !== "undefined") {
    window.lenisInstance?.stop();
  }
};

export const startLenis = () => {
  isScrollLocked = false;
  lenis?.start();
  lenis?.resize();
  if (typeof window !== "undefined") {
    window.lenisInstance?.start();
    window.lenisInstance?.resize();
    window.dispatchEvent(new Event("resize"));
    requestAnimationFrame(() => {
      lenis?.resize();
      window.lenisInstance?.resize();
    });
  }
};

export const scrollToTop = () => {
  if (typeof window !== "undefined") {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    lenis?.scrollTo(0, { immediate: true, force: true });
    window.lenisInstance?.scrollTo(0, { immediate: true, force: true });
  }
};

function ScrollManager() {
  const pathname = usePathname();
  const lenisInst = useLenis();

  // Keep references updated & handle page refresh / initial load
  useEffect(() => {
    if (!lenisInst) return;

    lenis = lenisInst;
    window.lenisInstance = lenisInst;

    // Synchronize locked state if stopLenis was called before Lenis initialized
    if (isScrollLocked) {
      lenisInst.stop();
    } else {
      lenisInst.start();
      lenisInst.resize();
    }

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    scrollToTop();

    const handleBeforeUnload = () => {
      scrollToTop();
    };

    const handleLenisScroll = () => {
      ScrollTrigger.update();
    };

    lenisInst.on("scroll", handleLenisScroll);

    const handleRefresh = () => {
      lenisInst.resize();
    };
    ScrollTrigger.addEventListener("refresh", handleRefresh);

    gsap.ticker.lagSmoothing(0);

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      lenisInst.off("scroll", handleLenisScroll);
      ScrollTrigger.removeEventListener("refresh", handleRefresh);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      lenis = null;
      window.lenisInstance = undefined;
    };
  }, [lenisInst]);

  // Handle route change scroll to top
  useEffect(() => {
    scrollToTop();
    const rafId = requestAnimationFrame(() => {
      scrollToTop();
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(rafId);
  }, [pathname]);

  // Browser back/forward: the page remounts (or is restored from bfcache) while
  // the browser restores its own scroll position, leaving ScrollTrigger start/
  // end values and pin spacers stale. Reset scroll and recalculate once the
  // new page's animations have been created and layout has settled.
  useEffect(() => {
    const timers: number[] = [];

    const resync = () => {
      timers.forEach(clearTimeout);
      timers.length = 0;
      scrollToTop();
      lenis?.resize();
      [0, 150, 500].forEach((delay) => {
        timers.push(
          window.setTimeout(() => {
            scrollToTop();
            lenis?.resize();
            ScrollTrigger.refresh(true);
          }, delay),
        );
      });
    };

    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) resync();
    };

    window.addEventListener("popstate", resync);
    window.addEventListener("pageshow", handlePageShow);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("popstate", resync);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  return null;
}

export default function SmoothScroll({ children }: { children: ReactNode }) {
  return (
    <>
      {/* <ReactLenis
        root
        options={{
          duration: 1.2,
          smoothWheel: true,
          prevent: (node: HTMLElement) => {
            const el = node.closest(".scrollable") as HTMLElement | null;
            if (!el) return false;
            return el.scrollHeight > el.clientHeight;
          },
        }}
      > */}
      <ReactLenis
        root
        options={{
          duration: 1.8, // Longer glide
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Natural deceleration
          smoothWheel: true, // Smooth mouse-wheel movement
          wheelMultiplier: 0.8, // Slower, controlled scroll
          touchMultiplier: 1.2,
          lerp: 0.075, // Soft, fluid movement

          prevent: (node: HTMLElement) => {
            const el = node.closest(".scrollable") as HTMLElement | null;
            if (!el) return false;
            return el.scrollHeight > el.clientHeight;
          },
        }}
      >
        <ScrollManager />
        {children}
      </ReactLenis>
    </>
  );
}
