"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap, registerGSAP, SplitText } from "@/website/utils/gsap";
import Modal from "@/website/components/common/Modal";
import { Maximize2 } from "lucide-react";
import Watermark from "@/website/components/common/Watermark";

export interface CommonHeroProps {
  data: {
    heading: {
      tagLine: string;
      main: string;
      sub: string;
    };
    shortDescription: string;
    files: {
      deskopImage: string;
      mobileImage: string;
      poster?: string;
    };
    alt: string;
    watermark?: string;
  };
}

export default function CommonHero({ data }: CommonHeroProps) {
  const { heading, shortDescription, files, alt, watermark } = data;
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  const isVideoFile = (url?: string) =>
    Boolean(url && /\.(mp4|webm|ogg|mov|m4v)($|\?)/i.test(url));
  const isDesktopVideo = isVideoFile(files?.deskopImage);
  const isMobileVideo = isVideoFile(files?.mobileImage);
  const hasVideo = isDesktopVideo || isMobileVideo;
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  const tagLineRef = useRef<HTMLSpanElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingRef1 = useRef<HTMLHeadingElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    registerGSAP();

    let mainSplit: SplitText | null = null;
    let subSplit: SplitText | null = null;
    let descSplit: SplitText | null = null;

    const ctx = gsap.context(() => {
      // Tagline animation
      gsap.from(tagLineRef.current, {
        y: 60,
        opacity: 0,
        scale: 0.96,
        // filter: "blur(10px)",
        duration: 1.4,
        ease: "power4.out",
        delay: 0.2,
      });
      // Main heading character animation
      if (headingRef.current) {
        mainSplit = SplitText.create(headingRef.current, {
          type: "chars",
        });

        gsap.from(mainSplit.chars, {
          y: 80,
          opacity: 0,
          rotationX: -90,
          stagger: 0.04,
          duration: 1,
          ease: "power3.out",
        });
      }

      // Sub heading character animation
      if (headingRef1.current) {
        subSplit = SplitText.create(headingRef1.current, {
          type: "chars",
        });

        gsap.from(subSplit.chars, {
          y: 80,
          opacity: 0,
          rotationX: -90,
          stagger: 0.04,
          duration: 1,
          delay: 0.2,
          ease: "power3.out",
        });
      }

      // Description line-by-line animation
      if (descriptionRef.current) {
        descSplit = SplitText.create(descriptionRef.current, {
          type: "lines",
          mask: "lines",
          linesClass: "hero-desc-line",
        });

        gsap.from(descSplit.lines, {
          yPercent: 100,
          opacity: 0,
          stagger: 0.12,
          duration: 0.9,
          delay: 0.6,
          ease: "power3.out",
        });
      }

      // Hero image reveal
      gsap.from(imageRef.current, {
        clipPath: "inset(100% 0% 0% 0%)",
        duration: 1.2,
        delay: 0.4,
        ease: "power4.inOut",
      });
    }, containerRef);

    return () => {
      mainSplit?.revert();
      subSplit?.revert();
      descSplit?.revert();
      ctx.revert();
    };
  }, []);

  // useEffect(() => {
  //   registerGSAP();

  //   const ctx = gsap.context(() => {
  //     const tl = gsap.timeline({
  //       defaults: {
  //         ease: "power3.out",
  //       },
  //     });

  //     // Tagline reveal
  //     tl.from(tagLineRef.current, {
  //       y: 40,
  //       opacity: 0,
  //       duration: 0.8,
  //     })

  //       // Main heading reveal
  //       .from(
  //         headingRef.current,
  //         {
  //           y: 100,
  //           opacity: 0,
  //           duration: 1.2,
  //           ease: "power4.out",
  //         },
  //         "-=0.4",
  //       )

  //       // Sub heading reveal
  //       .from(
  //         headingRef1.current,
  //         {
  //           y: 100,
  //           opacity: 0,
  //           duration: 1.2,
  //           ease: "power4.out",
  //         },
  //         "-=0.85",
  //       )

  //       // Paragraph reveal
  //       .from(
  //         descriptionRef.current,
  //         {
  //           y: 60,
  //           opacity: 0,
  //           duration: 1,
  //         },
  //         "-=0.7",
  //       )

  //       // Image bottom-to-top reveal
  //       .from(
  //         imageRef.current,
  //         {
  //           clipPath: "inset(100% 0% 0% 0%)",
  //           duration: 0.8,
  //           ease: "power4.inOut",
  //         },
  //         "-=0.5",
  //       );
  //   }, containerRef);

  //   return () => ctx.revert();
  // }, []);

  return (
    <section className="w-full pt-14 md:pt-32 lg:pt-35" ref={containerRef}>
      <div className="app-container">
        <div
          className="h-px bg-[#183C3533]/80 w-full mt-10 md:mt-0 mb-10 md:mb-14 lg:mb-20
        "
        />
        <span
          ref={tagLineRef}
          className="font-ramillas text-sm md:text-base lg:text-lg font-normal uppercase text-primary block mb-7 md:mb-6 lg:mb-6"
        >
          {heading.tagLine}
        </span>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 md:gap-6">
          <div className="md:w-[54%] lg:w-[48%]">
            <h1
              ref={headingRef}
              className="common-hero-heading font-ramillas text-2xl md:text-4xl lg:text-5xl text-[#252824] uppercase font-normal leading-tight whitespace-pre-line"
            >
              {heading.main}
            </h1>

            <h2
              ref={headingRef1}
              className="common-hero-heading font-ramillas text-2xl md:text-4xl lg:text-5xl text-[#252824] uppercase font-normal leading-tight whitespace-pre-line"
            >
              {heading.sub}
            </h2>
          </div>

          <p
            ref={descriptionRef}
            className="font-jost tracking-[0.3px] text-[13px] text-[#252824] md:max-w-72 md:pb-1 lg:max-w-100 lg:pb-2"
          >
            {shortDescription}
          </p>
        </div>
      </div>

      <div
        ref={imageRef}
        className="relative w-full h-[45vh] md:h-[420px] lg:h-117.5 mt-8"
      >
        {hasVideo ? (
          <div className="video-div">
            {isDesktopVideo ? (
              <div className="hidden md:block">
                <video
                  src={files.deskopImage}
                  poster={files.poster}
                  preload="auto"
                  muted
                  loop
                  playsInline
                  autoPlay={true}
                  className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
                />
              </div>
            ) : (
              <Image
                src={files.deskopImage}
                alt={alt}
                fill
                priority
                sizes="100vw"
                quality={100}
                className="hidden md:block object-cover object-center"
              />
            )}

            {isMobileVideo ? (
              <div className="block md:hidden">
                <video
                  src={files.mobileImage}
                  poster={files.poster}
                  preload="auto"
                  muted
                  loop
                  playsInline
                  autoPlay={true}
                  className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
                />
              </div>
            ) : (
              <Image
                src={files.mobileImage}
                alt={alt}
                fill
                priority
                sizes="100vw"
                className="block md:hidden object-cover object-center"
              />
            )}
          </div>
        ) : (
          <>
            <Image
              src={files.deskopImage}
              alt={alt}
              fill
              priority
              quality={100}
              sizes="(max-width: 640px) 1px, 100vw"
              className="hidden sm:block object-cover object-center"
            />
            <Image
              src={files.mobileImage}
              alt={alt}
              fill
              priority
              sizes="(max-width: 640px) 100vw, 1px"
              className="block sm:hidden object-cover object-center"
            />
          </>
        )}
        {watermark && !hasVideo && <Watermark label={watermark} />}
        {hasVideo && (
          <button
            type="button"
            onClick={() => setIsVideoModalOpen(true)}
            title="Open video in full view"
            aria-label="Open video in full view"
            className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 z-20 flex items-center gap-2 p-2.5 sm:px-4 sm:py-2.5 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-md border border-white/25 transition-all duration-300 hover:scale-105 shadow-xl cursor-pointer group"
          >
            <Maximize2 className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-white/90 group-hover:text-white transition-transform group-hover:scale-110" />
            <span className="font-jost text-[11px] sm:text-xs tracking-widest uppercase font-medium hidden sm:inline-block">
              Full View
            </span>
          </button>
        )}
      </div>

      {hasVideo && (
        <Modal
          isOpen={isVideoModalOpen}
          onClose={() => setIsVideoModalOpen(false)}
          closeOnBackdropClick
          className="aspect-video bg-black max-w-5xl"
        >
          {isVideoModalOpen && (
            <video
              src={
                typeof window !== "undefined" &&
                window.innerWidth < 768 &&
                isMobileVideo
                  ? files.mobileImage
                  : files.deskopImage || files.mobileImage
              }
              poster={files.poster}
              controls
              autoPlay
              playsInline
              className="w-full h-full object-contain"
            />
          )}
        </Modal>
      )}
    </section>
  );
}
