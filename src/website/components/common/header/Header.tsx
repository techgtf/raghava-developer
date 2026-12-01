"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, {
  useState,
  useEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import Navigations from "./Navigations";
import { ScrollTrigger } from "@/website/utils/gsap";

const noopSubscribe = () => () => {};

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const lastScrollYRef = useRef(0);

  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  const isHome = pathname === "/";
  const notHome = !isHome;

  // Ensure the navigation overlay always closes on route changes (e.g. link clicks or browser back/forward)
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (isNavOpen) setIsNavOpen(false);
  }

  // In production the prerendered header HTML can be built with a different
  // pathname than the browser has (e.g. dark logo on "/"), and React does not
  // patch mismatched attributes during hydration. `hydrated` flips from false
  // to true right after hydration; using it as the <header> key remounts the
  // header once so its DOM is rebuilt with the correct client-side values.
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  const headerColor = isScrolled
    ? "text-white"
    : notHome
      ? "text-primary"
      : "text-white";

  const logoSrc = isScrolled
    ? "/logo-white.svg"
    : notHome
      ? "/logo-primary.svg"
      : "/logo-white.svg";

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!notHome) {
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

  // Header is hidden during the intro loader via CSS in globals.css
  // (body:has(#website-loader) #site-header).

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const lastScrollY = lastScrollYRef.current;
      const scrollDiff = currentScrollY - lastScrollY;

      setIsScrolled(currentScrollY > 80);

      if (currentScrollY <= 80) {
        setIsVisible(true);
        lastScrollYRef.current = currentScrollY;
      } else if (scrollDiff > 20) {
        setIsVisible(false);
        lastScrollYRef.current = currentScrollY;
      } else if (scrollDiff < -20) {
        setIsVisible(true);
        lastScrollYRef.current = currentScrollY;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header
        key={hydrated ? "client" : "server"}
        id="site-header"
        className={`fixed top-0 left-0 right-0 w-full z-[40] transition-all duration-500 ease-in-out py-6 ${
          isVisible
            ? "translate-y-0 opacity-100 pointer-events-auto"
            : "-translate-y-full opacity-0 pointer-events-none"
        } ${isScrolled ? "backdrop-blur-xl md:py-4 bg-primary/50" : "md:py-10"}`}
      >
        <div className="w-full app-container flex justify-between items-center pointer-events-auto">
          {/* Contact */}
          <Link
            href="/contact"
            className={`font-ramillas capitalize transition-colors duration-300 ${headerColor}`}
          >
            contact us
          </Link>

          {/* Logo */}
          <Link href="/" onClick={handleLogoClick}>
            <Image
              src={logoSrc}
              alt="Raghava Logo"
              width={90}
              height={55}
              preload
              className="transition-all duration-300 h-auto max-h-10 lg:max-h-14"
            />
          </Link>

          {/* Menu Button */}
          <div
            onClick={() => setIsNavOpen(true)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setIsNavOpen(true);
            }}
            aria-label="Open Navigation Menu"
            className="flex items-center gap-4 cursor-pointer group select-none"
          >
            <span
              className={`block font-ramillas transition-colors duration-300 ${headerColor}`}
            >
              Menu
            </span>
            <div className="munu-icon flex flex-col gap-y-1">
              <span
                className={`block w-6 lg:w-8 py-[.8px] bg-current ${headerColor}`}
              />
              <span
                className={`block w-6 lg:w-8 py-[1px] bg-current ${headerColor}`}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Fullscreen Animated Navigation Overlay */}
      <Navigations isOpen={isNavOpen} onClose={() => setIsNavOpen(false)} />
    </>
  );
}
