"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { gsap, registerGSAP } from "@/website/utils/gsap";

export interface PartnerFormHeading {
  line1?: string;
  cursive?: string;
  line2?: string;
}

export interface PartnerFormFields {
  fullNameLabel?: string;
  phoneLabel?: string;
  emailLabel?: string;
  companyLabel?: string;
  reraNumberLabel?: string;
  reraCertificateLabel?: string;
  gstCertificateLabel?: string;
  panCardLabel?: string;
}

export interface PartnerFormData {
  tagline?: string;
  heading?: PartnerFormHeading;
  mascot?: {
    src: string;
    alt: string;
  };
  consentText?: string;
  submitButtonText?: string;
  fields?: PartnerFormFields;
}

export interface PartnerFormProps {
  data?: PartnerFormData;
  tagline?: string;
  heading?: PartnerFormHeading;
  mascot?: {
    src?: string;
    alt?: string;
  };
  consentText?: string;
  submitButtonText?: string;
  fields?: PartnerFormFields;
  className?: string;
}

interface FormState {
  fullName: string;
  phone: string;
  email: string;
  companyName: string;
  reraNumber: string;
  reraCertificate: File | null;
  gstCertificate: File | null;
  panCard: File | null;
  consent: boolean;
}

const initialFormState: FormState = {
  fullName: "",
  phone: "",
  email: "",
  companyName: "",
  reraNumber: "",
  reraCertificate: null,
  gstCertificate: null,
  panCard: null,
  consent: true,
};

/* ---------- animation helpers ---------- */

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Form fields: content fades up while its underline draws left → right.
 * Uses fromTo so it works for the first scroll-in and when the form
 * re-mounts after "submit another registration".
 */
function revealFields(tl: gsap.core.Timeline, container: Element, at: number) {
  gsap.utils
    .toArray<HTMLElement>("[data-field]", container)
    .forEach((field, i) => {
      const t = at + i * 0.14;
      const content = gsap.utils.toArray<HTMLElement>(
        "[data-field-content]",
        field,
      );
      const lines = gsap.utils.toArray<HTMLElement>("[data-line]", field);

      tl.fromTo(
        content,
        { autoAlpha: 0, y: 22 },
        { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out" },
        t,
      ).fromTo(
        lines,
        { autoAlpha: 1, scaleX: 0, transformOrigin: "left center" },
        {
          scaleX: 1,
          duration: 1.3,
          ease: "expo.inOut",
          clearProps: "transform",
        },
        t + 0.05,
      );
    });
}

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
        duration: reduced ? 0 : 0.7,
        ease: "expo.out",
        clearProps: "transform",
      },
    );
    return;
  }

  if (Number(gsap.getProperty(line, "opacity")) === 0) return; // already off
  gsap.killTweensOf(line);
  gsap.set(line, { transformOrigin: "right center" });
  gsap.to(line, {
    scaleX: 0,
    duration: reduced ? 0 : 0.5,
    ease: "expo.inOut",
    onComplete: () => {
      gsap.set(line, { autoAlpha: 0 });
    },
  });
}

const fieldFocus = {
  onFocus: (e: React.FocusEvent<HTMLElement>) =>
    setFocusLine(
      e.currentTarget.parentElement?.querySelector("[data-focus-line]"),
      true,
    ),
  onBlur: (e: React.FocusEvent<HTMLElement>) =>
    setFocusLine(
      e.currentTarget.parentElement?.querySelector("[data-focus-line]"),
      false,
    ),
};

// Underlines are spans (not CSS borders) so GSAP can draw them.
const baseLine = (
  <span
    data-line
    aria-hidden="true"
    className="pointer-events-none absolute left-0 bottom-0 h-0 w-full border-t border-primary/60"
  />
);

const focusLine = (
  <span
    data-focus-line
    aria-hidden="true"
    className="pointer-events-none absolute left-0 bottom-0 h-0 w-full border-t border-primary opacity-0"
  />
);

const inputClass =
  "w-full bg-transparent text-xs uppercase font-jost font-medium text-primary placeholder:text-[#616161] tracking-[1px] focus:outline-none";

/* ---------- upload field ---------- */

interface FileFieldProps {
  id: string;
  label: string;
  file: File | null;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onChange: (file: File | null) => void;
}

function FileField({ id, label, file, inputRef, onChange }: FileFieldProps) {
  return (
    <div
      data-field
      onClick={() => inputRef.current?.click()}
      onMouseEnter={(e) =>
        setFocusLine(e.currentTarget.querySelector("[data-focus-line]"), true)
      }
      onMouseLeave={(e) =>
        setFocusLine(e.currentTarget.querySelector("[data-focus-line]"), false)
      }
      className="relative pb-2.5 cursor-pointer group"
    >
      <input
        ref={inputRef}
        type="file"
        id={id}
        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
        className="hidden"
      />
      <div data-field-content className="flex items-center justify-between">
        <div className="flex-1 min-w-0 pr-2">
          {file ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-primary font-medium truncate font-jost uppercase tracking-[1px]">
                {file.name}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(null);
                  if (inputRef.current) inputRef.current.value = "";
                }}
                className="text-[#616161] hover:text-red-700 transition-colors text-xs font-bold"
                title="Remove file"
              >
                ✕
              </button>
            </div>
          ) : (
            <span className="text-[11px] sm:text-[12px] uppercase font-jost font-medium tracking-[1px] text-[#616161] group-hover:text-primary transition-colors select-none">
              {label}
            </span>
          )}
        </div>
        <div className="shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5">
          <Image
            src="/channel-partners/form/upload.svg"
            alt="Upload"
            width={18}
            height={18}
            className="w-4 h-4 sm:w-[18px] sm:h-[18px] object-contain"
          />
        </div>
      </div>
      {baseLine}
      {focusLine}
    </div>
  );
}

/* ---------- component ---------- */

export default function PartnerForm({
  data,
  tagline,
  heading,
  mascot,
  consentText,
  submitButtonText,
  fields,
  className = "",
}: PartnerFormProps) {
  const resolvedData: PartnerFormData = {
    tagline: tagline ?? data?.tagline,
    heading: {
      line1:
        heading?.line1 ??
        data?.heading?.line1,
      cursive:
        heading?.cursive ??
        data?.heading?.cursive,
      line2:
        heading?.line2 ??
        data?.heading?.line2,
    },
    mascot: {
      src:
        mascot?.src ?? data?.mascot?.src ?? "",
      alt:
        mascot?.alt ?? data?.mascot?.alt ?? "",
    },
    consentText:
      consentText ?? data?.consentText,
    submitButtonText:
      submitButtonText ??
      data?.submitButtonText,
    fields: {
      fullNameLabel:
        fields?.fullNameLabel ??
        data?.fields?.fullNameLabel,
      phoneLabel:
        fields?.phoneLabel ??
        data?.fields?.phoneLabel,
      emailLabel:
        fields?.emailLabel ??
        data?.fields?.emailLabel,
      companyLabel:
        fields?.companyLabel ??
        data?.fields?.companyLabel,
      reraNumberLabel:
        fields?.reraNumberLabel ??
        data?.fields?.reraNumberLabel,
      reraCertificateLabel:
        fields?.reraCertificateLabel ??
        data?.fields?.reraCertificateLabel,
      gstCertificateLabel:
        fields?.gstCertificateLabel ??
        data?.fields?.gstCertificateLabel,
      panCardLabel:
        fields?.panCardLabel ??
        data?.fields?.panCardLabel,
    },
  };

  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const reraFileRef = useRef<HTMLInputElement>(null);
  const gstFileRef = useRef<HTMLInputElement>(null);
  const panFileRef = useRef<HTMLInputElement>(null);
  const prevStatus = useRef<"idle" | "submitting" | "submitted">("idle");

  const [formValues, setFormValues] = useState<FormState>(initialFormState);
  const [status, setStatus] = useState<"idle" | "submitting" | "submitted">(
    "idle",
  );
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    registerGSAP();
    const section = sectionRef.current;
    if (!section) return;

    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const toggleActions = "play none none reverse";

      // 1. Tagline
      gsap.from("[data-tagline]", {
        opacity: 0,
        x: -24,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
          trigger: "[data-tagline]",
          start: "top 85%",
          toggleActions,
        },
      });

      // 2. Heading lines: each one has its own trigger
      gsap.utils
        .toArray<HTMLElement>("[data-heading-line]")
        .forEach((line, i) => {
          gsap.from(line, {
            opacity: 0,
            y: 60,
            skewY: 4,
            transformOrigin: "left bottom",
            duration: 1.1,
            delay: i * 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: line,
              start: "top 88%",
              toggleActions,
            },
          });
        });

      // 3. Mascot: rise and settle, then float (float tween is created once)
      const float = gsap.to("[data-mascot-img] img", {
        y: -10,
        duration: 2.4,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        paused: true,
      });

      gsap.from("[data-mascot-img]", {
        opacity: 0,
        y: 90,
        scale: 0.92,
        rotate: -3,
        transformOrigin: "50% 100%",
        duration: 1.3,
        ease: "back.out(1.2)",
        scrollTrigger: {
          trigger: "[data-mascot-img]",
          start: "top 85%",
          toggleActions,
        },
        onComplete: () => float.play(),
        onReverseComplete: () => float.pause(0),
      });

      // 4. Field rows: content fades up + underline draws left → right
      gsap.utils.toArray<HTMLElement>("[data-field-row]").forEach((row) => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            start: "top 90%",
            toggleActions,
          },
        });
        revealFields(tl, row, 0);
      });

      // 5. Consent + submit rows: simple fade up
      gsap.utils.toArray<HTMLElement>("[data-form-row]").forEach((row) => {
        gsap.from(row, {
          opacity: 0,
          y: 30,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: {
            trigger: row,
            start: "top 90%",
            toggleActions,
          },
        });
      });
    }, section);

    return () => ctx.revert();
  }, []);

  /* Re-play the field reveal when the form re-mounts after "submit another" */
  useEffect(() => {
    const prev = prevStatus.current;
    prevStatus.current = status;
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;

    if (status === "idle" && prev === "submitted") {
      const tl = gsap.timeline();
      revealFields(tl, el, 0.1);
      return () => {
        tl.kill();
      };
    }
  }, [status]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errorMessage) setErrorMessage("");
  };

  const handleFileChange = (
    key: "reraCertificate" | "gstCertificate" | "panCard",
    file: File | null,
  ) => {
    setFormValues((prev) => ({
      ...prev,
      [key]: file,
    }));
    if (errorMessage) setErrorMessage("");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formValues.fullName.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }
    if (!formValues.phone.trim()) {
      setErrorMessage("Please enter your phone number.");
      return;
    }
    if (!formValues.email.trim()) {
      setErrorMessage("Please enter your email address.");
      return;
    }
    if (!formValues.companyName.trim()) {
      setErrorMessage("Please enter your company name.");
      return;
    }
    if (!formValues.reraNumber.trim()) {
      setErrorMessage("Please enter your RERA registration number.");
      return;
    }
    if (!formValues.consent) {
      setErrorMessage("Please authorize communication consent to continue.");
      return;
    }

    setStatus("submitting");
    setErrorMessage("");

    setTimeout(() => {
      setStatus("submitted");
    }, 1000);
  };

  const handleReset = () => {
    setFormValues(initialFormState);
    setStatus("idle");
    setErrorMessage("");
  };

  const rowClass = "grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10 lg:gap-12";

  return (
    <section
      ref={sectionRef}
      id="channel-partner-form"
      aria-label="Become a Channel Partner"
      className={`relative w-full bg-[#F4F0E7] text-primary overflow-hidden py-16 sm:py-20 lg:py-24 ${className}`.trim()}
    >
      <div className="app-container">
        {/* ================= TOP SECTION: Tagline & Staggered Heading ================= */}
        <div className="relative w-full">
          {/* Tagline */}
          <div className="mb-6 lg:mb-0 lg:absolute lg:left-0 lg:top-2">
            <span
              data-tagline
              className="font-ramillas text-base text-[#252824] uppercase font-normal block"
            >
              {resolvedData.tagline}
            </span>
          </div>

          {/* Heading block – starts ~20% from left, no overlapping lines */}
          <div className="w-fit max-w-full flex flex-col mx-auto lg:mx-0 lg:ml-[20%]">
            {/* Line 1 */}
            <span
              data-heading-line
              className="font-ramillas text-[clamp(1.5rem,2.9vw,44px)] font-light uppercase leading-normal lg:leading-15.5 text-primary self-start"
            >
              {resolvedData.heading?.line1}
            </span>

            {/* Line 2 – cursive */}
            <span
              data-heading-line
              className="font-altesse text-[clamp(3.25rem,7.4vw,116px)] leading-normal lg:leading-15.5 text-primary ml-6 sm:ml-10 lg:ml-[9%] mt-1 select-none whitespace-nowrap tracking-[-1px] lg:pt-3 lg:pb-1"
            >
              {resolvedData.heading?.cursive}
            </span>

            {/* Line 3 */}
            <span
              data-heading-line
              className="font-ramillas text-[clamp(1.5rem,2.9vw,44px)] font-light uppercase leading-normal lg:leading-15.5 text-primary self-end mt-1 sm:mt-6 lg:mr-[-18%]"
            >
              {resolvedData.heading?.line2}
            </span>
          </div>
        </div>

        {/* ================= LOWER SECTION: Mascot + Form ================= */}
        <div className="mt-10 sm:mt-12 lg:mt-0 flex flex-col items-center gap-10 lg:grid lg:grid-cols-[28%_53%] lg:gap-x-[11%] lg:items-end lg:justify-start lg:pr-[8%]">
          {/* LEFT: Mascot */}
          <div className="relative w-[220px] sm:w-[260px] lg:w-[100%] lg:-ml-[8%] flex justify-center lg:justify-start">
            <div data-mascot-img className="relative w-full aspect-[464/640]">
              <Image
                src={
                  resolvedData.mascot?.src ?? "/channel-partners/form/horse.png"
                }
                alt={resolvedData.mascot?.alt ?? "Channel Partner Mascot"}
                fill
                sizes="(max-width: 640px) 220px, (max-width: 1024px) 260px, 28vw"
                className="object-contain object-bottom pointer-events-none select-none"
                priority
                quality={100}
              />
            </div>
          </div>

          {/* RIGHT: Partner Form */}
          <div className="w-full max-w-[680px] lg:max-w-none">
            {status === "submitted" ? (
              <div className="border border-secondary/40 bg-secondary/10 p-8 sm:p-12 text-left space-y-4">
                <span className="font-altesse text-5xl sm:text-6xl text-primary block leading-none">
                  Thank You
                </span>
                <p className="font-jost text-sm sm:text-base text-[#252824] leading-relaxed">
                  Your channel partner registration has been submitted
                  successfully. Our partner relations team will review your
                  credentials and reach out shortly.
                </p>
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="bg-primary hover:bg-[#122e28] text-white font-jost text-xs tracking-[0.2em] uppercase font-medium px-8 py-3 transition-colors duration-300 cursor-pointer"
                  >
                    SUBMIT ANOTHER REGISTRATION
                  </button>
                </div>
              </div>
            ) : (
              <form
                ref={formRef}
                onSubmit={handleSubmit}
                noValidate
                className="space-y-6 sm:space-y-8"
              >
                {/* Error Banner */}
                {errorMessage && (
                  <div className="text-xs text-red-700 bg-red-100/80 px-4 py-2 border border-red-300 font-jost">
                    {errorMessage}
                  </div>
                )}

                {/* ROW 1: FULL NAME & PHONE NUMBER */}
                <div data-field-row className={rowClass}>
                  <div data-field className="relative pb-2.5">
                    <input
                      data-field-content
                      type="text"
                      id="cp-full-name"
                      name="fullName"
                      value={formValues.fullName}
                      onChange={handleInputChange}
                      placeholder={
                        resolvedData.fields?.fullNameLabel ?? "FULL NAME*"
                      }
                      required
                      className={inputClass}
                      {...fieldFocus}
                    />
                    {baseLine}
                    {focusLine}
                  </div>

                  <div data-field className="relative pb-2.5">
                    <input
                      data-field-content
                      type="tel"
                      id="cp-phone"
                      name="phone"
                      value={formValues.phone}
                      onChange={handleInputChange}
                      placeholder={
                        resolvedData.fields?.phoneLabel ?? "PHONE NUMBER*"
                      }
                      required
                      className={inputClass}
                      {...fieldFocus}
                    />
                    {baseLine}
                    {focusLine}
                  </div>
                </div>

                {/* ROW 2: EMAIL ADDRESS & COMPANY NAME */}
                <div data-field-row className={rowClass}>
                  <div data-field className="relative pb-2.5">
                    <input
                      data-field-content
                      type="email"
                      id="cp-email"
                      name="email"
                      value={formValues.email}
                      onChange={handleInputChange}
                      placeholder={
                        resolvedData.fields?.emailLabel ?? "EMAIL ADDRESS*"
                      }
                      required
                      className={inputClass}
                      {...fieldFocus}
                    />
                    {baseLine}
                    {focusLine}
                  </div>

                  <div data-field className="relative pb-2.5">
                    <input
                      data-field-content
                      type="text"
                      id="cp-company"
                      name="companyName"
                      value={formValues.companyName}
                      onChange={handleInputChange}
                      placeholder={
                        resolvedData.fields?.companyLabel ?? "COMPANY NAME*"
                      }
                      required
                      className={inputClass}
                      {...fieldFocus}
                    />
                    {baseLine}
                    {focusLine}
                  </div>
                </div>

                {/* ROW 3: RERA REGISTRATION NUMBER & RERA CERTIFICATE */}
                <div data-field-row className={rowClass}>
                  <div data-field className="relative pb-2.5">
                    <input
                      data-field-content
                      type="text"
                      id="cp-rera-number"
                      name="reraNumber"
                      value={formValues.reraNumber}
                      onChange={handleInputChange}
                      placeholder={
                        resolvedData.fields?.reraNumberLabel ??
                        "RERA REGISTRATION NUMBER*"
                      }
                      required
                      className={inputClass}
                      {...fieldFocus}
                    />
                    {baseLine}
                    {focusLine}
                  </div>

                  <FileField
                    id="cp-rera-cert"
                    label={
                      resolvedData.fields?.reraCertificateLabel ??
                      "RERA CERTIFICATE*"
                    }
                    file={formValues.reraCertificate}
                    inputRef={reraFileRef}
                    onChange={(f) => handleFileChange("reraCertificate", f)}
                  />
                </div>

                {/* ROW 4: GST CERTIFICATE & PAN CARD */}
                <div data-field-row className={rowClass}>
                  <FileField
                    id="cp-gst-cert"
                    label={
                      resolvedData.fields?.gstCertificateLabel ??
                      "GST CERTIFICATE*"
                    }
                    file={formValues.gstCertificate}
                    inputRef={gstFileRef}
                    onChange={(f) => handleFileChange("gstCertificate", f)}
                  />

                  <FileField
                    id="cp-pan-card"
                    label={resolvedData.fields?.panCardLabel ?? "PAN CARD*"}
                    file={formValues.panCard}
                    inputRef={panFileRef}
                    onChange={(f) => handleFileChange("panCard", f)}
                  />
                </div>

                {/* ROW 5: Consent Checkbox */}
                <div data-form-row className="pt-2 sm:pt-3">
                  <label className="flex items-start gap-3 cursor-pointer group select-none">
                    <div className="relative mt-0.5 shrink-0">
                      <input
                        type="checkbox"
                        checked={formValues.consent}
                        onChange={(e) =>
                          setFormValues((prev) => ({
                            ...prev,
                            consent: e.target.checked,
                          }))
                        }
                        className="sr-only"
                      />
                      <div
                        className={`w-3.5 h-3.5 flex items-center justify-center transition-colors duration-200 ${
                          formValues.consent
                            ? "bg-primary border border-primary text-white"
                            : "border border-[#616161] bg-transparent"
                        }`}
                      >
                        {formValues.consent && (
                          <svg
                            className="w-2.5 h-2.5 text-white stroke-current"
                            viewBox="0 0 12 12"
                            fill="none"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="2 6 4.5 9 10 3" />
                          </svg>
                        )}
                      </div>
                    </div>
                    <p className="font-jost text-[10px] sm:text-xs leading-normal lg:leading-4.5 text-[#616161] font-light tracking-[0.5px]">
                      {resolvedData.consentText}
                    </p>
                  </label>
                </div>

                {/* ROW 6: Submit Button */}
                <div data-form-row className="pt-2 sm:pt-4">
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="bg-primary hover:bg-secondary text-white font-jost text-[11px] sm:text-sm tracking-[1px] uppercase px-8 py-3 sm:py-3.5 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {status === "submitting"
                      ? "SUBMITTING..."
                      : resolvedData.submitButtonText}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
