"use client";

import React, { useState, useEffect, useRef } from "react";
import { CommonFaqs as CommonFaqsType } from "@/website/types/CommonTypes";
import { gsap, registerGSAP } from "@/website/utils/gsap";

export interface CommonFaqsProps {
  faqs: CommonFaqsType[];
  defaultOpenId?: string;
}

export type CommonFaqosPrps = CommonFaqsProps;

export default function CommonFaqs({ faqs, defaultOpenId }: CommonFaqsProps) {
  const [openId, setOpenId] = useState<string | null>(
    defaultOpenId ?? (faqs.length > 0 ? faqs[0].id : null),
  );

  const containerRef = useRef<HTMLDivElement>(null);

  const handleToggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  useEffect(() => {
    registerGSAP();

    const ctx = gsap.context(() => {
      const container = containerRef.current;
      if (!container) return;

      const items = container.querySelectorAll<HTMLElement>(".faq-card-item");
      if (!items || items.length === 0) return;

      gsap.fromTo(
        items,
        {
          opacity: 0,
          y: 28,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: {
            trigger: container,
            start: "top 82%",
            toggleActions: "play none none reverse",
          },
        },
      );
    }, containerRef);

    return () => ctx.revert();
  }, [faqs]);

  return (
    <div className="w-full pt-12 sm:pt-16 lg:pt-20">
      <div
        ref={containerRef}
        className="max-w-[852px] mx-auto space-y-4 sm:space-y-5"
      >
        {faqs.map((faq, index) => {
          const isOpen = openId === faq.id;
          const itemNumber = index + 1;

          return (
            <div key={faq.id || index} className="faq-card-item w-full">
              <button
                type="button"
                onClick={() => handleToggle(faq.id)}
                aria-expanded={isOpen}
                className="w-full text-left flex items-center justify-between border rounded-[50px] rounded-tl-none rounded-tr-[50px] rounded-br-[50px] border-[#E59000] bg-[#F6EEDD] hover:bg-[#F3E5CF] hover:border-[#D6A96C] px-6 sm:px-8 py-4 sm:py-5 transition-all duration-200 shadow-[0px_1px_6px_0px_#183C351A] group"
              >
                <div className="flex items-center gap-3 sm:gap-4 pr-4">
                  <span className="font-ramillas text-primary text-base sm:text-xl font-normal shrink-0">
                    {itemNumber}.
                  </span>

                  <span className="font-ramillas text-primary text-base sm:text-xl font-normal ">
                    {faq.que}
                  </span>
                </div>

                <div className="shrink-0 flex items-center justify-center w-7 h-7 rounded-full bg-secondary/10 group-hover:bg-secondary/20 transition-colors">
                  <svg
                    className={`w-3.5 h-3.5 text-[#153f36] transition-transform duration-300 ease-out ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                  >
                    <path
                      d="M2.5 4.5L6 8L9.5 4.5"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </button>

              <div
                className={`grid transition-all duration-400 ease-in-out ${
                  isOpen
                    ? "grid-rows-[1fr] opacity-100 mt-3 sm:mt-4"
                    : "grid-rows-[0fr] opacity-0 mt-0 pointer-events-none"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="ml-auto w-[92%] sm:w-[75%] md:w-[68%] border border-[#E59000] bg-[#F5F0E7] rounded-l-[32px] rounded-tr-[24px] rounded-br-none p-6 sm:py-7 sm:px-9 shadow-xs">
                    <p className="font-jost text-xs sm:text-[14px] text-[#252824] leading-5.5">
                      {faq.ans}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
