"use client";
import { CommonHeading } from "@/website/types/CommonTypes";
import Image from "next/image";
import React, { useEffect, useRef } from "react";
import Button from "../common/Button";
import useZoomOut from "@/website/hooks/useZoomOut";
import { registerGSAP, gsap } from "@/website/utils/gsap";

export interface ContactLocationMapProps {
  heading: CommonHeading;
  files: {
    desktop: string;
    mobile: string;
    logo: string;
    mapIcon: string;
  };
  alt: string;
  mapSug: string;
}

export default function ContactLocationMap({
  ...props
}: ContactLocationMapProps) {
  const { heading, files, alt, mapSug } = props;

  const containerRef = useRef<HTMLDivElement>(null);
  // Background Zoom
  //   const { containerRef, imageRef } = useZoomOut<HTMLDivElement, HTMLDivElement>(
  //     {
  //       initialScale: 1.4,
  //       finalScale: 1,
  //       start: "top bottom",
  //       end: "center center",
  //       scrub: true,
  //     },
  //   );

  const headingMain = useRef<HTMLHeadingElement>(null);
  const headingSub = useRef<HTMLHeadingElement>(null);
  const headingCursive = useRef<HTMLHeadingElement>(null);
  const btnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGSAP();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: {
          ease: "power3.out",
        },
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 85%", // Triggers as the section is about to enter the viewport
          toggleActions: "play none none reverse",
        },
      });

      tl.from(headingMain.current, {
        y: 100,
        opacity: 0,
        duration: 0.8,
      })
        .from(
          headingCursive.current,
          {
            y: 80,
            opacity: 0,
            duration: 1,
          },
          "-=0.4",
        )
        .from(
          headingSub.current,
          {
            y: 60,
            opacity: 0,
            duration: 0.9,
          },
          "-=0.7",
        )
        .from(
          btnRef.current,
          {
            y: 60,
            opacity: 0,
            duration: 0.9,
          },
          "-=0.4",
        );
    }, containerRef);

    return () => ctx.revert();
  }, [containerRef]);

  return (
    <div ref={containerRef} className="h-screen relative">
      <div className="absolute inset-0 w-full h-full">
        <Image
          src={files.desktop}
          alt={alt}
          fill
          className="object-cover hidden lg:block"
        />
        <Image
          src={files.mobile}
          alt={alt}
          fill
          className="object-cover lg:hidden"
        />
      </div>
      <div className="app-container-small relative h-full">
        <div className="absolute z-10 top-[20vh] lg:top-[30vh] left-0 right-0 mx-auto w-fit flex flex-col items-center">
          <Image
            src={files.logo}
            alt="logo"
            width={150}
            height={190}
            className="h-auto mb-3"
          />
          <img src={files.mapIcon} alt="map icon" />
        </div>
        <div className="absolute px-4 lg:px-0 z-10 bottom-[15vh] lg:bottom-[20vh] left-0 right-0 mx-auto max-w-7xl lg:flex justify-between items-end">
          <div className="flex flex-col w-[65%] lg:w-[40%]">
            <h2
              ref={headingMain}
              className="font-ramillas text-3xl sm:text-4xl lg:text-[2.75rem] text-primary tracking-wide uppercase leading-none font-light text-left"
            >
              {heading?.main || "YOUR NEXT"}
            </h2>
            <span
              ref={headingCursive}
              className="font-altesse text-6xl sm:text-7xl lg:text-[8.5rem] text-primary leading-none capitalize block text-center font-normal"
            >
              {heading?.cursive || ""}
            </span>
            <h2
              ref={headingSub}
              className="font-ramillas text-3xl sm:text-4xl lg:text-[2.75rem] text-primary tracking-wide uppercase leading-none font-light text-right pt-4 sm:pt-6"
            >
              {heading?.sub || "CHAPTER"}
            </h2>
          </div>
          <div
            ref={btnRef}
            className="btn-div flex justify-end lg:block lg:mt-0 mt-8"
          >
            <Button
              label="View google map"
              variant="white"
              className="bg-primary py-3.5 px-5.5"
              iconInvert="invert-100"
              href={mapSug}
              target="_blank"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
