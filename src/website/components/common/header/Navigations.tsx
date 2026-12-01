"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "@/website/utils/gsap";
import { gsap } from "@/website/utils/gsap";
import { stopLenis, startLenis } from "@/src/website/components/SmoothScroll";

// export const RaghavaPagesList = [
//   { name: "Home", slug: "/" },
//   { name: "About us", slug: "/about" },
//   { name: "Projects", slug: "/projects" },
//   { name: "Career", slug: "/career" },
//   { name: "Media Center", slug: "/media-center" },
//   // { name: "partners", slug: "/partners" },
//   { name: "channel partners", slug: "/channel-partners" },
//   { name: "FAQ", slug: "/faq" },
//   // { name: "testimonials", slug: "/testimonials" },
//   { name: "Blogs", slug: "/blogs" },
//   { name: "Contact Us", slug: "/contact" },
//   { name: "NRI Corner", slug: "/nri-corner" },
//   { name: "EMI Calculator", slug: "/emi-calculator" },
//   { name: "Home Loan", slug: "/home-loan" },
//   { name: "Tax Benefits", slug: "/tax-benefits" },
//   { name: "Manifesto", slug: "/manifesto" },
// ];
export const RaghavaPagesList = [
  { name: "Home", slug: "/" },
  { name: "About us", slug: "/about" },
  { name: "Projects", slug: "/projects" },
  { name: "Iris", slug: "/residential/iris" },
  { name: "Sage", slug: "/residential/sage" },
  { name: "Wave", slug: "/residential/wave" },
];

const socialMediaLinks = [
  {
    name: "Facebook",
    slug: "https://www.facebook.com/worldofraghava/",
    iconClass: "fb",
  },
  {
    name: "Instagram",
    slug: "https://www.instagram.com/worldofraghava/",
    iconClass: "insta",
  },
  {
    name: "X",
    slug: "https://x.com/worldofraghava/",
    iconClass: "x",
  },
  {
    name: "LinkedIn",
    slug: "https://www.linkedin.com/company/worldofraghava/",
    iconClass: "li",
  },
  {
    name: "YouTube",
    slug: "https://www.youtube.com/@worldofraghava",
    iconClass: "yt",
  },
];

interface NavigationsProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Navigations({ isOpen, onClose }: NavigationsProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const bgImageRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const activeTlRef = useRef<gsap.core.Timeline | null>(null);
  const activeCtxRef = useRef<gsap.Context | null>(null);
  const isClosingRef = useRef(false);

  const [viewport, setViewport] = useState<"mobile" | "tablet" | "desktop">(
    "desktop",
  );
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    const checkViewport = () => {
      const width = window.innerWidth;
      if (width < 768) {
        setViewport("mobile");
      } else if (width < 1024) {
        setViewport("tablet");
      } else {
        setViewport("desktop");
      }
    };
    checkViewport();
    window.addEventListener("resize", checkViewport);
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  const midOfPages = Math.ceil(RaghavaPagesList.length / 2);
  const leftColLinks = RaghavaPagesList.slice(0, midOfPages);
  const rightColLinks = RaghavaPagesList.slice(midOfPages);

  // Closed clip (starts collapsed at top-right for all viewports)
  const closedClip = "polygon(100% 0%, 100% 0%, 100% 0%, 100% 0%, 100% 0%)";

  // Open clip: Desktop has wide landscape slope; Tablet & Mobile give wider bottom so 2 columns fit cleanly
  const openClip =
    viewport === "mobile"
      ? "polygon(0% 16%, 100% 0%, 100% 8%, 92% 100%, 0% 100%)"
      : viewport === "tablet"
        ? "polygon(0% 22%, 100% 0%, 100% 11%, 86% 100%, 0% 100%)"
        : "polygon(0% 30%, 100% 0%, 100% 14.7%, 58.5% 100%, 0% 100%)";

  const topLine =
    viewport === "mobile"
      ? { x1: 0, y1: 160, x2: 1000, y2: 0 }
      : viewport === "tablet"
        ? { x1: 0, y1: 220, x2: 1000, y2: 0 }
        : { x1: 0, y1: 300, x2: 1000, y2: 0 };

  const diagonalLine =
    viewport === "mobile"
      ? { x1: 1000, y1: 80, x2: 920, y2: 1000 }
      : viewport === "tablet"
        ? { x1: 1000, y1: 110, x2: 860, y2: 1000 }
        : { x1: 1000, y1: 147, x2: 585, y2: 1000 };

  const pathname = usePathname();

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    slug: string,
  ) => {
    startLenis();
    onClose();
    if (slug === "/" && pathname === "/") {
      e.preventDefault();
      if (typeof window !== "undefined") {
        if (window.lenisInstance) {
          window.lenisInstance.scrollTo(0, {
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            onComplete: () => {
              ScrollTrigger.refresh();
            },
          });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }
    }
  };

  const closeMenu = useCallback(() => {
    onClose();
  }, [onClose]);

  // Mount the overlay as soon as it opens (state adjusted during render, not in an effect)
  if (isOpen && !shouldRender) {
    setShouldRender(true);
  }

  // Entrance & exit animation lifecycle driven by isOpen + shouldRender
  useEffect(() => {
    if (!shouldRender) return;

    if (isOpen) {
      isClosingRef.current = false;
      stopLenis();

      // Kill any prior timeline before starting entrance
      activeTlRef.current?.kill();
      activeCtxRef.current?.revert();

      const ctx = gsap.context(() => {
        gsap.set(bgImageRef.current, { opacity: 0, scale: 1.05 });
        gsap.set(topBarRef.current, { opacity: 0, y: -20 });
        gsap.set(maskRef.current, { clipPath: closedClip });
        gsap.set(".nav-anim-item", { opacity: 0, y: 25 });

        const tl = gsap.timeline({
          onComplete: () => {
            if (activeTlRef.current === tl) {
              activeTlRef.current = null;
            }
          },
        });
        activeTlRef.current = tl;

        // Step 1: Background image and top bar (logo & close button) appear
        tl.to(bgImageRef.current, {
          opacity: 1,
          scale: 1,
          duration: 0.55,
          ease: "power2.out",
        });

        tl.to(
          topBarRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: "power2.out",
          },
          "-=0.35",
        );

        // Step 2: Dark green mask sweeps open from the top-right across the screen
        tl.to(
          maskRef.current,
          {
            clipPath: openClip,
            duration: 0.85,
            ease: "power3.inOut",
          },
          "-=0.25",
        );

        // Step 3: Links and social icons glide in
        tl.to(
          ".nav-anim-item",
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.03,
            ease: "power2.out",
          },
          "-=0.4",
        );
      }, overlayRef);

      activeCtxRef.current = ctx;
    } else if (!isClosingRef.current) {
      isClosingRef.current = true;
      // Unlock scroll immediately so route transitions are never left scroll-locked
      startLenis();

      // Interrupt any in-progress entrance animation instead of ignoring the close
      activeTlRef.current?.kill();
      activeTlRef.current = null;

      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          onComplete: () => {
            isClosingRef.current = false;
            activeTlRef.current = null;
            activeCtxRef.current = null;
            setShouldRender(false);
            startLenis();
          },
        });
        activeTlRef.current = tl;

        // 1. Fade out links and socials first
        tl.to(".nav-anim-item", {
          opacity: 0,
          y: 12,
          duration: 0.22,
          stagger: 0.015,
          ease: "power2.in",
        });

        // 2. Shrink the dark green mask up into the top-right
        tl.to(
          maskRef.current,
          {
            clipPath: closedClip,
            duration: 0.65,
            ease: "power3.inOut",
          },
          "-=0.08",
        );

        // 3. Fade out top bar and background image
        tl.to(
          [topBarRef.current, bgImageRef.current],
          {
            opacity: 0,
            duration: 0.35,
            ease: "power2.inOut",
          },
          "-=0.35",
        );
      }, overlayRef);

      activeCtxRef.current = ctx;
    }
  }, [shouldRender, isOpen, closedClip, openClip]);

  // Guarantee scroll is unlocked and GSAP timelines are cleaned up on unmount
  useEffect(() => {
    return () => {
      activeTlRef.current?.kill();
      activeCtxRef.current?.revert();
      startLenis();
    };
  }, []);

  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMenu();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeMenu]);

  if (!shouldRender) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[99999] w-screen h-screen overflow-hidden select-none pointer-events-auto"
    >
      {/* 1. Full-screen Background Nature Image */}
      <div
        ref={bgImageRef}
        className="absolute inset-0 w-full h-full will-change-transform z-0 bg-primary"
        style={{ opacity: 0 }}
      >
        <Image
          src="/common/navigation-bg.webp"
          alt="Navigation Landscape Background"
          fill
          loading="eager"
          sizes="100vw"
          className="object-cover object-center lg:block hidden blur-xs"
        />
        <Image
          src="/common/navigation-bg-mb.webp"
          alt="Navigation Landscape Background"
          fill
          loading="eager"
          sizes="100vw"
          className="object-cover object-center lg:hidden block blur-xs"
        />
        {/* Subtle dark vignette overlay for optimal contrast */}
        <div className="absolute inset-0 bg-black/25 pointer-events-none" />
      </div>

      {/* 2. Top Header Bar (Sitting on top of background image) */}
      <div
        ref={topBarRef}
        className="absolute top-0 inset-x-0 z-30 flex justify-between items-center px-5 sm:px-12 lg:px-16 pt-5 sm:pt-8 lg:pt-10 pointer-events-auto"
        style={{ opacity: 0 }}
      >
        {/* Left: White Skyline Logo */}
        <Link
          href="/"
          onClick={(e) => handleNavClick(e, "/")}
          className="group inline-block"
        >
          <Image
            src="/logo-white.svg"
            alt="Raghava Logo"
            width={120}
            height={70}
            priority
            className="w-20 sm:w-28 md:w-32 h-auto transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {/* Right: CLOSE button with X */}
        <button
          type="button"
          onClick={closeMenu}
          className="flex items-center gap-2 text-white/90 hover:text-secondary font-jost text-xs sm:text-[13px] tracking-[0.25em] sm:tracking-[0.28em] uppercase font-medium transition-colors cursor-pointer group py-2 px-1"
          aria-label="Close Navigation"
        >
          <span>CLOSE</span>
          <span className="text-sm sm:text-base font-light transition-transform duration-300 group-hover:rotate-90">
            ✕
          </span>
        </button>
      </div>

      {/* 3. Dark Green Angled Polygon Mask with Gold Accent Border */}
      <div
        ref={maskRef}
        className="absolute inset-0 z-20 w-full h-full bg-primary will-change-[clip-path]"
        style={{ clipPath: closedClip, WebkitClipPath: closedClip }}
      >
        {/* SVG Gold Gradient Accent along top and diagonal cuts */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient
              id="topGoldGradient"
              gradientUnits="userSpaceOnUse"
              x1={topLine.x1}
              y1={topLine.y1}
              x2={topLine.x2}
              y2={topLine.y2}
            >
              <stop offset="0%" stopColor="#FFF4D4" stopOpacity="0" />
              <stop offset="12%" stopColor="#FFE094" stopOpacity="0.3" />
              <stop offset="28%" stopColor="#F8C464" stopOpacity="0.7" />
              <stop offset="50%" stopColor="#FFAE2B" stopOpacity="1" />
              <stop offset="72%" stopColor="#F8C464" stopOpacity="0.7" />
              <stop offset="88%" stopColor="#FFE094" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#FFF4D4" stopOpacity="0" />
            </linearGradient>

            <linearGradient
              id="diagonalGoldGradient"
              gradientUnits="userSpaceOnUse"
              x1={diagonalLine.x1}
              y1={diagonalLine.y1}
              x2={diagonalLine.x2}
              y2={diagonalLine.y2}
            >
              <stop offset="0%" stopColor="#FFF4D4" stopOpacity="0" />
              <stop offset="12%" stopColor="#FFE094" stopOpacity="0.3" />
              <stop offset="28%" stopColor="#F8C464" stopOpacity="0.7" />
              <stop offset="50%" stopColor="#FFAE2B" stopOpacity="1" />
              <stop offset="72%" stopColor="#F8C464" stopOpacity="0.7" />
              <stop offset="88%" stopColor="#FFE094" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#FFF4D4" stopOpacity="0" />
            </linearGradient>

            <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Top Line: Ambient soft glow */}
          <line
            x1={topLine.x1}
            y1={topLine.y1}
            x2={topLine.x2}
            y2={topLine.y2}
            stroke="url(#topGoldGradient)"
            strokeWidth="4.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            opacity="0.45"
            filter="url(#goldGlow)"
          />

          {/* Top Line: Core brilliant gold streak */}
          <line
            x1={topLine.x1}
            y1={topLine.y1}
            x2={topLine.x2}
            y2={topLine.y2}
            stroke="url(#topGoldGradient)"
            strokeWidth="1.75"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            opacity="0.95"
          />

          {/* Diagonal Line: Ambient soft glow */}
          <line
            x1={diagonalLine.x1}
            y1={diagonalLine.y1}
            x2={diagonalLine.x2}
            y2={diagonalLine.y2}
            stroke="url(#diagonalGoldGradient)"
            strokeWidth="4.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            opacity="0.45"
            filter="url(#goldGlow)"
          />

          {/* Diagonal Line: Core brilliant gold streak */}
          <line
            x1={diagonalLine.x1}
            y1={diagonalLine.y1}
            x2={diagonalLine.x2}
            y2={diagonalLine.y2}
            stroke="url(#diagonalGoldGradient)"
            strokeWidth="1.75"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            opacity="0.95"
          />
        </svg>

        {/* Navigation Content inside the Dark Green Area */}
        <div className="relative w-full h-full flex flex-col justify-end overflow-y-auto pb-7 sm:pb-12 md:pb-16 lg:pb-30 pt-20 sm:pt-24 lg:pt-28 px-5 sm:px-12 lg:px-20 xl:px-24">
          <div className="w-full md:w-fit lg:w-full max-w-4xl my-auto sm:my-0 flex flex-col justify-end">
            {/* Two-Column Navigation Links Grid */}
            <div className="grid grid-cols-2 gap-x-4 sm:gap-x-10 md:gap-x-14 lg:gap-x-20 gap-y-3 sm:gap-y-4 md:gap-y-5 lg:gap-y-6 pb-6 lg:pb-4">
              {/* Column 1 */}
              <div className="flex flex-col gap-y-2.5 sm:gap-y-4 lg:gap-y-4.5">
                {leftColLinks.map((item) => (
                  <Link
                    key={item.slug}
                    href={item.slug}
                    onClick={(e) => handleNavClick(e, item.slug)}
                    className="nav-anim-item font-ramillas text-[13px] sm:text-base md:text-xl lg:text-[1.55rem] text-[#f5f0e7] hover:text-secondary uppercase tracking-[2px] transition-colors duration-300 w-fit leading-tight"
                  >
                    {item.name}
                  </Link>
                ))}
              </div>

              {/* Column 2 */}
              <div className="flex flex-col gap-y-2.5 sm:gap-y-4 lg:gap-y-4.5">
                {rightColLinks.map((item) => (
                  <Link
                    key={item.slug}
                    href={item.slug}
                    onClick={(e) => handleNavClick(e, item.slug)}
                    className="nav-anim-item font-ramillas text-[13px] sm:text-base md:text-xl lg:text-[1.55rem] text-[#f5f0e7] hover:text-secondary uppercase tracking-[2px] transition-colors duration-300 w-fit leading-tight"
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Social Media Circular Icons (Bottom Left) */}
            <div className="flex items-center gap-2.5 sm:gap-3.5 pt-1 sm:pt-2">
              {socialMediaLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.slug}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="nav-anim-item w-7 h-7 sm:w-9 sm:h-9 rounded-full border border-white/40 hover:border-secondary text-white/80 hover:text-secondary transition-all duration-300 flex items-center justify-center hover:scale-110 shrink-0"
                >
                  {social.iconClass === "fb" && (
                    <svg
                      className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current"
                      viewBox="0 0 24 24"
                    >
                      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03.17-1.4 1.3-1.4H17.5V2.5h-3.13C11.3 2.5 10 3.86 10 6.64v2.86H7v4h3V22h4v-8.5z" />
                    </svg>
                  )}
                  {social.iconClass === "insta" && (
                    <svg
                      className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-none stroke-current stroke-[1.8]"
                      viewBox="0 0 24 24"
                    >
                      <rect
                        x="2.5"
                        y="2.5"
                        width="19"
                        height="19"
                        rx="5"
                        ry="5"
                      />
                      <circle cx="12" cy="12" r="4.2" />
                      <circle
                        cx="17.5"
                        cy="6.5"
                        r="1"
                        className="fill-current stroke-none"
                      />
                    </svg>
                  )}
                  {social.iconClass === "x" && (
                    <svg
                      className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current"
                      viewBox="0 0 24 24"
                    >
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  )}
                  {social.iconClass === "li" && (
                    <svg
                      className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current"
                      viewBox="0 0 24 24"
                    >
                      <circle cx="4.98" cy="4.5" r="2.2" />
                      <path d="M9.2 8.5v12.5h3.8v-6.2c0-1.6.3-3.2 2.3-3.2 2 0 2 1.9 2 3.3v6.1h3.8v-6.9c0-3.3-.7-5.8-4.5-5.8-1.8 0-3 1-3.5 2h-.1V8.5H9.2zM3.1 8.5h3.8V21H3.1z" />
                    </svg>
                  )}
                  {social.iconClass === "yt" && (
                    <svg
                      className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current"
                      viewBox="0 0 24 24"
                    >
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                  )}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
