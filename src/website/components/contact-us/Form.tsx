"use client";

import { contactSchema } from "@/website/schemas/contactSchema";
import { validateForm } from "@/website/utils/validateForm";
import React, { useState } from "react";
import toast from "react-hot-toast";

export interface ContactFormValues {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  message: string;
  consent: boolean;
}

const initialFormValues: ContactFormValues = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  message: "",
  consent: true,
};

export interface FormProps {
  className?: string;
  onSuccess?: () => void;
}

// Animated underlines (drawn by GSAP in ContactForm.tsx):
//  - data-line:       resting line, draws left → right on scroll-in
//  - data-focus-line: dark line, wipes in on focus / out on blur
const underline = (
  <>
    <span
      data-line
      aria-hidden="true"
      className="pointer-events-none absolute left-0 bottom-0 h-0 w-full border-t border-primary/60"
    />
    <span
      data-focus-line
      aria-hidden="true"
      className="pointer-events-none absolute left-0 bottom-0 h-0 w-full border-t border-primary opacity-0"
    />
  </>
);

const inputClass =
  "w-full bg-transparent pb-3 text-sm sm:text-base font-jost text-[#616161] placeholder:text-[#616161] placeholder:uppercase placeholder:text-xs placeholder:font-medium placeholder:tracking-[1.5px] focus:outline-none";

export default function Form({ className = "", onSuccess }: FormProps) {
  const [formValues, setFormValues] =
    useState<ContactFormValues>(initialFormValues);
  const [status, setStatus] = useState<"idle" | "submitting" | "submitted">(
    "idle",
  );
  const [errorMessage, setErrorMessage] = useState<string>("");

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errorMessage) setErrorMessage("");
  };

  const resetForm = () => {
    setFormValues({
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
      message: "",
      consent: true,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const validation = validateForm(contactSchema, formValues);

    if (!validation.success) {
      toast.error(Object.values(validation.errors || {})[0]);
      return;
    }

    setStatus("submitting");
    setErrorMessage("");
    resetForm();

    // Simulate submission delay
    setTimeout(() => {
      setStatus("submitted");
      if (onSuccess) onSuccess();
    }, 1000);
  };

  return (
    <div className={`w-full ${className}`}>
      <form onSubmit={handleSubmit} className="space-y-8 sm:space-y-10">
        {/* ROW 1: FIRST NAME & LAST NAME */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 lg:gap-x-12 gap-y-8">
          {/* First Name */}
          <div data-field className="relative">
            <input
              data-field-content
              type="text"
              id="firstName"
              aria-label="FIRST NAME*"
              placeholder="FIRST NAME*"
              name="firstName"
              value={formValues.firstName}
              onChange={handleInputChange}
              className={inputClass}
            />
            {underline}
          </div>

          {/* Last Name */}
          <div data-field className="relative">
            <input
              data-field-content
              type="text"
              id="lastName"
              aria-label="LAST NAME*"
              placeholder="LAST NAME*"
              name="lastName"
              value={formValues.lastName}
              onChange={handleInputChange}
              className={inputClass}
            />
            {underline}
          </div>
        </div>

        {/* ROW 2: PHONE NUMBER & EMAIL ADDRESS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 lg:gap-x-12 gap-y-8">
          {/* Phone Number */}
          <div data-field className="relative">
            <input
              data-field-content
              type="tel"
              id="phone"
              aria-label="PHONE NUMBER*"
              placeholder="PHONE NUMBER*"
              name="phone"
              value={formValues.phone}
              onChange={handleInputChange}
              className={inputClass}
            />
            {underline}
          </div>

          {/* Email Address */}
          <div data-field className="relative">
            <input
              data-field-content
              type="email"
              id="email"
              aria-label="EMAIL ADDRESS*"
              placeholder="EMAIL ADDRESS*"
              name="email"
              value={formValues.email}
              onChange={handleInputChange}
              className={inputClass}
            />
            {underline}
          </div>
        </div>

        {/* ROW 3: MESSAGE */}
        <div data-field className="relative">
          <textarea
            data-field-content
            id="message"
            aria-label="MESSAGE"
            placeholder="MESSAGE"
            name="message"
            rows={3}
            value={formValues.message}
            onChange={handleInputChange}
            className={`${inputClass} resize-none`}
          />
          {underline}
        </div>

        {/* ROW 4: CONSENT CHECKBOX */}
        <div data-form-row className="pt-2">
          <label className="flex items-start gap-3.5 cursor-pointer group select-none leading-normal lg:leading-4.5">
            <div className="relative shrink-0 h-lh flex items-center">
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
                    : "border border-[#252824]/40 bg-transparent"
                }`}
              >
                {formValues.consent && (
                  <svg
                    className="w-2.5 h-2.5 text-white stroke-current"
                    viewBox="0 0 12 12"
                    fill="none"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="2 6 4.5 9 10 3" />
                  </svg>
                )}
              </div>
            </div>
            <p className="font-jost text-xs tracking-[0.5px] text-[##505050] font-light">
              I authorize Raghava Projects and its representatives to Call, SMS,
              Email or WhatsApp me about its updates and notifications. This
              consent overrides any registration for DND / NDNC.
            </p>
          </label>
        </div>

        {/* ROW 5: SUBMIT BUTTON */}
        <div data-form-row className="pt-2 sm:pt-4">
          <button
            type="submit"
            disabled={status === "submitting"}
            className="bg-primary hover:bg-secondary h-11.5 flex items-center justify-center text-center text-white font-jost text-xs sm:text-sm tracking-[1px] uppercase min-w-44.75 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {status === "submitting" ? "SUBMITTING..." : "SUBMIT NOW"}
          </button>
        </div>
      </form>
    </div>
  );
}
