"use client";
import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { useRouter } from "next/navigation";

export default function PageNotFound() {
  const router = useRouter();
  return (
    <section className="relative w-full min-h-screen flex items-center justify-center bg-[#F5F0E7] overflow-hidden px-4 py-24 sm:py-32 lg:py-40">
      {/* Background Watermark 404 */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
      >
        <span className="font-ramillas text-[120px] sm:text-[220px] lg:text-[340px] text-primary/6 font-normal tracking-tighter leading-none -translate-y-4">
          404
        </span>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 app-container max-w-3xl mx-auto text-center flex flex-col items-center">
        {/* Top Tagline */}
        <span className="font-jost text-xs sm:text-sm uppercase tracking-[0.25em] text-[#BFA888] font-medium mb-3 sm:mb-4 block">
          Error 404 · Uncharted Territory
        </span>

        {/* Heading with Cursive Accent */}
        <div className="relative mb-5 sm:mb-6">
          <h1 className="font-ramillas text-3xl sm:text-5xl lg:text-6xl text-primary font-normal uppercase tracking-wide leading-tight">
            Something Rare Is
          </h1>
          <span className="font-altesse text-5xl sm:text-7xl lg:text-8xl text-secondary block capitalize -mt-2 sm:-mt-4 leading-none select-none">
            Lost
          </span>
        </div>

        {/* Description */}
        <p className="font-jost text-xs sm:text-sm lg:text-base text-[#252824]/75 font-light leading-relaxed max-w-lg mb-8 sm:mb-10">
          The page you are searching for might have been moved, renamed, or no
          longer exists. Let us guide you back to familiar spaces.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 px-7 py-3 text-xs uppercase tracking-[0.22em] font-medium text-primary hover:text-secondary border border-primary/30 hover:border-primary transition-all duration-300 rounded-sm cursor-pointer"
          >
            <span>RETURN HOME</span>
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
          <button
            onClick={() => router.back()}
            className="group inline-flex items-center gap-2 px-7 py-3 text-xs uppercase tracking-[0.22em] font-medium text-white bg-primary hover:bg-primary/90 transition-all duration-300 rounded-sm shadow-sm cursor-pointer"
          >
            <span>Go Back</span>
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
