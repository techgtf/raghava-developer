"use client";

import React, {
  useLayoutEffect,
  useRef,
  useCallback,
  useImperativeHandle,
} from "react";
import {
  X,
  MapPin,
  Briefcase,
  Clock,
  Building2,
  ArrowRight,
} from "lucide-react";
import Modal from "@/website/components/common/Modal";
import type { JobItem } from "@/website/components/career/CareerJobs";
import { fontVariables } from "@/website/fonts/fonts";
import { gsap } from "@/website/utils/gsap";

export interface JobDetailsModalProps {
  isOpen: boolean;
  job: JobItem | null;
  onClose: () => void;
}

type CloseFn = (afterClose?: () => void) => void;

export interface JobModalHandle {
  close: CloseFn;
}

/* ------------------------------------------------------------------ */
/*  Inner body: mounts when the Modal opens, so the intro plays on     */
/*  mount and the exit plays before the parent actually unmounts us.   */
/* ------------------------------------------------------------------ */
function JobModalBody({
  job,
  onClose,
  handleRef,
}: {
  job: JobItem;
  onClose: () => void;
  handleRef: React.Ref<JobModalHandle>;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const isClosingRef = useRef(false);
  const introRef = useRef<gsap.core.Timeline | null>(null);

  const getEls = () => {
    const wrapper = wrapperRef.current;
    const panel = wrapper?.parentElement as HTMLElement | null;
    let overlay = panel?.parentElement as HTMLElement | null;
    // Only touch the overlay if it really is the Modal backdrop
    if (
      !overlay ||
      overlay === document.body ||
      !overlay.classList.contains("backdrop-blur-sm")
    ) {
      overlay = null;
    }
    return { wrapper, panel, overlay };
  };

  /* ----------------------------- INTRO ----------------------------- */
  useLayoutEffect(() => {
    const { wrapper, panel, overlay } = getEls();
    if (!wrapper || !panel) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(wrapper);

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          gsap.set(panel, { clearProps: "clipPath,transform,willChange" });
        },
      });
      introRef.current = tl;

      gsap.set(panel, { willChange: "transform, clip-path, opacity" });

      // Backdrop
      if (overlay) {
        tl.fromTo(
          overlay,
          { opacity: 0 },
          { opacity: 1, duration: 0.6, ease: "power2.out" },
          0,
        );
      }

      // Panel: clip-path curtain reveal + soft rise & scale
      tl.fromTo(
        panel,
        {
          opacity: 0,
          y: 60,
          scale: 0.97,
          clipPath: "inset(14% 0% 0% 0%)",
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1,
          ease: "expo.out",
        },
        0.05,
      );

      // Header gold line draws across
      tl.fromTo(
        q('[data-anim="line"]'),
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.1,
          ease: "expo.out",
          transformOrigin: "left center",
        },
        0.35,
      );

      // Category tag
      tl.fromTo(
        q('[data-anim="category"]'),
        { opacity: 0, x: -16 },
        { opacity: 1, x: 0, duration: 0.7 },
        0.3,
      );

      // Title: masked slide-up reveal
      tl.fromTo(
        q('[data-anim="title"]'),
        { yPercent: 115, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.9, ease: "expo.out" },
        0.38,
      );

      // Metadata chips
      tl.fromTo(
        q('[data-anim="chip"]'),
        { opacity: 0, y: 14, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.07 },
        0.52,
      );

      // Close button
      tl.fromTo(
        q('[data-anim="close"]'),
        { opacity: 0, scale: 0.5, rotate: -90 },
        {
          opacity: 1,
          scale: 1,
          rotate: 0,
          duration: 0.7,
          ease: "back.out(1.7)",
        },
        0.5,
      );

      // Body sections, then their list items
      tl.fromTo(
        q('[data-anim="section"]'),
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.75, stagger: 0.12 },
        0.6,
      );
      tl.fromTo(
        q('[data-anim="li"]'),
        { opacity: 0, x: -14 },
        { opacity: 1, x: 0, duration: 0.5, stagger: 0.045, ease: "power2.out" },
        0.75,
      );

      // Footer
      tl.fromTo(
        q('[data-anim="footer-text"]'),
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.6 },
        0.85,
      );
      tl.fromTo(
        q('[data-anim="footer-btn"]'),
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.09 },
        0.9,
      );
    }, wrapper);

    return () => ctx.revert();
  }, []);

  /* ----------------------------- EXIT ------------------------------ */
  const requestClose: CloseFn = useCallback(
    (afterClose) => {
      if (isClosingRef.current) return;
      isClosingRef.current = true;

      const { wrapper, panel, overlay } = getEls();
      const finish = () => {
        onClose();
        afterClose?.();
      };

      if (
        !wrapper ||
        !panel ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        finish();
        return;
      }

      introRef.current?.kill();
      const q = gsap.utils.selector(wrapper);

      const tl = gsap.timeline({ onComplete: finish });
      gsap.set(panel, { willChange: "transform, clip-path, opacity" });

      // Content leaves first, bottom to top
      tl.to(
        q(
          '[data-anim="footer-btn"], [data-anim="footer-text"], [data-anim="section"], [data-anim="chip"], [data-anim="category"], [data-anim="title"], [data-anim="close"]',
        ),
        {
          opacity: 0,
          y: -10,
          duration: 0.28,
          ease: "power2.in",
          stagger: { each: 0.015, from: "end" },
        },
        0,
      );

      // Panel curtain closes
      tl.to(
        panel,
        {
          opacity: 0,
          y: 36,
          scale: 0.97,
          clipPath: "inset(0% 0% 14% 0%)",
          duration: 0.5,
          ease: "power3.in",
        },
        0.12,
      );

      // Backdrop fades
      if (overlay) {
        tl.to(
          overlay,
          { opacity: 0, duration: 0.45, ease: "power2.inOut" },
          0.2,
        );
      }
    },
    [onClose],
  );

  // Expose the animated close to the outer component (backdrop click / Escape)
  useImperativeHandle(handleRef, () => ({ close: requestClose }), [
    requestClose,
  ]);

  const handleApply = () => {
    requestClose(() => {
      if (typeof window === "undefined") return;
      window.dispatchEvent(
        new CustomEvent("raghava:select-job", {
          detail: { position: job.title },
        }),
      );
      document
        .getElementById("career-form")
        ?.scrollIntoView({ behavior: "smooth" });
    });
  };

  return (
    // `contents` keeps the Modal's flex layout untouched
    <div ref={wrapperRef} className="contents">
      {/* Modal Header */}
      <div className="shrink-0 p-5 sm:p-7 bg-[#F5F0E7]/90 relative">
        {/* Animated divider (replaces static border-b) */}
        <span
          data-anim="line"
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-px w-full bg-secondary/40 origin-left"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-px w-full bg-primary/10 z-0"
        />

        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2 pr-6">
            {/* Category Tag */}
            <div
              data-anim="category"
              className="inline-flex items-center gap-2"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-secondary shrink-0" />
              <span className="font-jost text-[11px] sm:text-xs uppercase tracking-[0.2em] text-secondary font-medium">
                {job.category}
              </span>
            </div>

            {/* Job Title (masked reveal) */}
            <div className="overflow-hidden pb-1">
              <h2
                data-anim="title"
                className="font-ramillas text-2xl sm:text-3xl lg:text-4xl text-primary font-normal tracking-wide uppercase leading-tight"
              >
                {job.title}
              </h2>
            </div>

            {/* Quick Metadata Chips */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-1 text-primary/75 text-xs sm:text-[13px] font-jost">
              <span
                data-anim="chip"
                className="inline-flex items-center gap-1.5 bg-white/70 border border-primary/10 px-2.5 py-1 rounded-none"
              >
                <MapPin className="w-3.5 h-3.5 text-secondary shrink-0" />
                <span>{job.location}</span>
              </span>

              {job.department && (
                <span
                  data-anim="chip"
                  className="inline-flex items-center gap-1.5 bg-white/70 border border-primary/10 px-2.5 py-1 rounded-none"
                >
                  <Building2 className="w-3.5 h-3.5 text-secondary shrink-0" />
                  <span>{job.department}</span>
                </span>
              )}

              {job.experience && (
                <span
                  data-anim="chip"
                  className="inline-flex items-center gap-1.5 bg-white/70 border border-primary/10 px-2.5 py-1 rounded-none"
                >
                  <Clock className="w-3.5 h-3.5 text-secondary shrink-0" />
                  <span>{job.experience}</span>
                </span>
              )}

              {job.type && (
                <span
                  data-anim="chip"
                  className="inline-flex items-center gap-1.5 bg-white/70 border border-primary/10 px-2.5 py-1 rounded-none"
                >
                  <Briefcase className="w-3.5 h-3.5 text-secondary shrink-0" />
                  <span>{job.type}</span>
                </span>
              )}

              {job.workplaceType && (
                <span
                  data-anim="chip"
                  className="hidden sm:inline-flex items-center gap-1.5 bg-white/70 border border-primary/10 px-2.5 py-1 rounded-none"
                >
                  <span>{job.workplaceType}</span>
                </span>
              )}
            </div>
          </div>

          {/* Close Button */}
          <button
            data-anim="close"
            type="button"
            onClick={() => requestClose()}
            aria-label="Close job details"
            className="shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-primary/15 flex items-center justify-center text-primary/70 hover:text-primary hover:bg-primary/5 hover:rotate-90 transition-[background-color,color,transform] duration-300 cursor-pointer"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      {/* Modal Scrollable Body */}
      <div className="scrollable flex-1 min-h-0 overflow-y-auto p-5 sm:p-7 space-y-6 sm:space-y-8 text-primary/85 text-sm sm:text-[15px] leading-relaxed">
        {job.overview && (
          <div data-anim="section">
            <h3 className="font-ramillas text-xs sm:text-sm uppercase tracking-[0.16em] text-secondary font-medium mb-2.5">
              Role Overview
            </h3>
            <p className="font-jost text-primary/80 leading-relaxed">
              {job.overview}
            </p>
          </div>
        )}

        {job.responsibilities && job.responsibilities.length > 0 && (
          <div data-anim="section">
            <h3 className="font-ramillas text-xs sm:text-sm uppercase tracking-[0.16em] text-secondary font-medium mb-3">
              Key Responsibilities
            </h3>
            <ul className="space-y-2.5 font-jost">
              {job.responsibilities.map((resp, i) => (
                <li
                  key={`resp-${i}`}
                  data-anim="li"
                  className="flex items-start gap-3"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary shrink-0 mt-2" />
                  <span className="leading-relaxed text-primary/85">
                    {resp}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {job.qualifications && job.qualifications.length > 0 && (
          <div data-anim="section">
            <h3 className="font-ramillas text-xs sm:text-sm uppercase tracking-[0.16em] text-secondary font-medium mb-3">
              Qualifications & Experience
            </h3>
            <ul className="space-y-2.5 font-jost">
              {job.qualifications.map((qual, i) => (
                <li
                  key={`qual-${i}`}
                  data-anim="li"
                  className="flex items-start gap-3"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary shrink-0 mt-2" />
                  <span className="leading-relaxed text-primary/85">
                    {qual}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {job.benefits && job.benefits.length > 0 && (
          <div data-anim="section">
            <h3 className="font-ramillas text-xs sm:text-sm uppercase tracking-[0.16em] text-secondary font-medium mb-3">
              What We Offer
            </h3>
            <ul className="space-y-2.5 font-jost">
              {job.benefits.map((benefit, i) => (
                <li
                  key={`ben-${i}`}
                  data-anim="li"
                  className="flex items-start gap-3"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary shrink-0 mt-2" />
                  <span className="leading-relaxed text-primary/85">
                    {benefit}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Modal Footer */}
      <div className="shrink-0 p-4 sm:p-6 border-t border-primary/10 bg-[#F5F0E7]/90 flex items-center justify-between gap-4 flex-wrap">
        <p
          data-anim="footer-text"
          className="hidden sm:block font-jost text-xs text-primary/60 tracking-wide"
        >
          Ready to make your mark at Raghava?
        </p>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <button
            data-anim="footer-btn"
            type="button"
            onClick={() => requestClose()}
            className="px-4 sm:px-5 py-2.5 border border-primary/20 text-primary text-xs sm:text-sm uppercase font-jost tracking-wider font-medium hover:bg-primary/5 transition-colors cursor-pointer"
          >
            Close
          </button>
          <button
            data-anim="footer-btn"
            type="button"
            onClick={handleApply}
            className="group flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 bg-primary text-white text-xs sm:text-sm uppercase font-jost tracking-wider font-medium hover:bg-primary/90 transition-colors cursor-pointer"
          >
            <span>Apply Now</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Outer component                                                    */
/* ------------------------------------------------------------------ */
export default function JobDetailsModal({
  isOpen,
  job,
  onClose,
}: JobDetailsModalProps) {
  const handleRef = useRef<JobModalHandle>(null);

  if (!job) return null;

  // Backdrop click / Escape are routed through the animated close
  const handleModalClose = () => {
    if (handleRef.current) handleRef.current.close();
    else onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleModalClose}
      closeOnBackdropClick={true}
      closeOnEscape={true}
      showCloseButton={false}
      overlayClassName="bg-black/75 backdrop-blur-sm p-3 sm:p-6 md:p-8 z-50 flex items-center justify-center"
      className={`w-full max-w-3xl bg-[#FAF7F2] text-primary border border-secondary/30 shadow-2xl rounded-none md:rounded-xs overflow-hidden flex flex-col max-h-[90vh] ${fontVariables}`}
    >
      <JobModalBody job={job} onClose={onClose} handleRef={handleRef} />
    </Modal>
  );
}
