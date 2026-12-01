"use client";

import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";
import React, { useEffect, useRef } from "react";
import { CompanyContactDetails } from "@/website/types/CommonTypes";
import { gsap, registerGSAP } from "@/website/utils/gsap";

export interface ContactContentProps {
  heading: {
    main: string;
    sub: string;
  };
  files: {
    desktop: string;
    mobile: string;
  };
  alt: string;
  contactDetails: CompanyContactDetails[];
}


function ContactIcon({ iconClass }: { iconClass: string }) {
  const iconProps = {
    "aria-hidden": true as const,
    size: 16,
    strokeWidth: 2.5,
  };

  if (iconClass === "phone") return <Phone {...iconProps} />;
  if (iconClass === "mail") return <Mail {...iconProps} />;

  return <MapPin {...iconProps} />;
}

function getContactHref(detail: CompanyContactDetails) {
  if (detail.iconClass === "phone") {
    return `tel:${detail.contactField.replace(/[^\d+]/g, "")}`;
  }

  if (detail.iconClass === "mail") {
    return `mailto:${detail.contactField}`;
  }

  return undefined;
}

function ContactCard({
  detail,
  className = "",
}: {
  detail: CompanyContactDetails;
  className?: string;
}) {
  const href = getContactHref(detail);
  const ContactField = href ? "a" : "p";

  return (
    <article
      className={`
        flex aspect-auto min-h-[230px] flex-col
       px-6 pt-8 pb-10 text-primary
        shadow-[0_8px_28px_rgba(35,25,14,0.08)]
        sm:min-h-[260px]
        lg:aspect-[0.948] lg:min-h-0
        ${className}
      `}
      style={{ backgroundImage: "url(/common/bg-card.webp)" }}
    >
      {/* Card Header */}
      <div className="flex items-center justify-between gap-3 border-b border-primary/10 pb-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-white">
          <ContactIcon iconClass={detail.iconClass} />
        </span>

        <span className="font-ramillas text-sm sm:text-base lg:text-[17px]">
          {detail.title}
        </span>
      </div>

      {/* Card Content */}
      <div className="mt-auto pt-6">
        <ContactField
          {...(href ? { href } : {})}
          className="block font-ramillas text-lg leading-[1.25] sm:text-xl lg:text-[24px]"
        >
          {detail.contactField}
        </ContactField>

        <p className="mt-4 max-w-[280px] font-jost text-[11px] leading-[1.55] text-primary/90 sm:text-xs">
          {detail.shortDescription}
        </p>
      </div>
    </article>
  );
}

export default function ContactContent({
  heading: { main, sub },
  files: { desktop, mobile },
  alt,
  contactDetails,
}: ContactContentProps) {
  const [call, email, office] = contactDetails;

  const desktopImage = desktop;

  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const callCardRef = useRef<HTMLDivElement>(null);
  const emailCardRef = useRef<HTMLDivElement>(null);
  const officeCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGSAP();

    const section = sectionRef.current;
    const bg = bgRef.current;
    if (!section || !bg) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Desktop parallax with layered depths
      mm.add("(min-width: 1024px)", () => {
        // Background smooth parallax
        gsap.fromTo(
          bg,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          },
        );

        // Heading subtle parallax
        if (headingRef.current) {
          gsap.fromTo(
            headingRef.current,
            { y: 35 },
            {
              y: -35,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 1.2,
              },
            },
          );
        }

        // Top Right Card (Call Us)
        if (callCardRef.current) {
          gsap.fromTo(
            callCardRef.current,
            { y: 25 },
            {
              y: -25,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            },
          );
        }

        // Bottom Left Card (Mail Us)
        if (emailCardRef.current) {
          gsap.fromTo(
            emailCardRef.current,
            { y: 45 },
            {
              y: -45,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 1.25,
              },
            },
          );
        }

        // Bottom Right Card (Corporate Office)
        if (officeCardRef.current) {
          gsap.fromTo(
            officeCardRef.current,
            { y: 30 },
            {
              y: -30,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 1.1,
              },
            },
          );
        }
      });

      // Mobile parallax: subtle background motion
      mm.add("(max-width: 1023px)", () => {
        gsap.fromTo(
          bg,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          },
        );
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative isolate min-h-screen overflow-hidden bg-[#f5f0e7] text-primary lg:h-screen lg:min-h-[640px]"
    >
      {/* Background Wrapper with Parallax Bleed */}
      <div
        ref={bgRef}
        className="pointer-events-none absolute -bottom-[12%] -top-[12%] left-0 right-0 h-[124%] w-full will-change-transform"
      >
        {/* Desktop Background */}
        <Image
          src={desktopImage}
          alt={alt}
          fill
          priority
          sizes="100vw"
          className="hidden object-cover object-center lg:block"
        />

        {/* Mobile Background */}
        {mobile && (
          <Image
            src={mobile}
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-center lg:hidden brightness-85"
          />
        )}
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-[1440px] flex-col px-5 pb-8 pt-16 sm:px-8 lg:block lg:h-full lg:min-h-0 lg:px-0 lg:pb-0 lg:pt-0">
        {/* Mobile Heading */}
        <div className="mb-10 ml-[8%] text-white lg:hidden">
          <p className="font-ramillas text-3xl font-light uppercase leading-none sm:text-4xl">
            {main}
          </p>

          <p className="mt-2 lg:-mt-1 ml-8 font-altesse text-6xl capitalize leading-[0.9] sm:text-7xl">
            {sub}!
          </p>
        </div>

        {/* Desktop Heading with Parallax */}
        <div
          ref={headingRef}
          className="absolute left-[38%] top-[18.5%] hidden will-change-transform text-white lg:block"
        >
          <p className="font-ramillas text-[clamp(36px,3.2vw,46px)] font-light uppercase leading-none">
            {main}
          </p>

          <p className="mt-4 ml-14 whitespace-nowrap font-altesse text-[clamp(74px,7vw,104px)] capitalize leading-[0.85]">
            {sub}!
          </p>
        </div>

        {/* Contact Cards Grid with Parallax Floating */}
        <div
          className="
            mt-auto grid grid-cols-1 gap-4
            sm:grid-cols-2
            lg:absolute lg:right-[5.55%] lg:top-[10.84%]
            lg:mt-0 lg:w-[43.33%]
            lg:grid-cols-2 lg:gap-x-9 lg:gap-y-9
          "
        >
          {/* Call - Top Right */}
          {call && (
            <div
              ref={callCardRef}
              className="will-change-transform sm:col-start-2 lg:col-start-2 lg:row-start-1"
            >
              <ContactCard detail={call} className="h-full w-full" />
            </div>
          )}

          {/* Email - Bottom Left */}
          {email && (
            <div
              ref={emailCardRef}
              className="will-change-transform lg:col-start-1 lg:row-start-2"
            >
              <ContactCard detail={email} className="h-full w-full" />
            </div>
          )}

          {/* Office - Bottom Right */}
          {office && (
            <div
              ref={officeCardRef}
              className="will-change-transform lg:col-start-2 lg:row-start-2"
            >
              <ContactCard detail={office} className="h-full w-full" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
