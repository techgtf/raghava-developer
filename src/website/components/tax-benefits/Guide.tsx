"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap, registerGSAP, SplitText } from "@/website/utils/gsap";
import CommonFaqs from "@/website/components/common/footer/CommonFaqs";
import { CommonFaqs as CommonFaqsType } from "@/website/types/CommonTypes";

export interface GuideProps {
  data: {
    heading: {
      line1: string;
      line2: string;
      cursive: string;
    };
    description: string;
    image: {
      src: string;
      alt: string;
    };
  };
  faqs: CommonFaqsType[];
}

const OVAL_FADE =
  "radial-gradient(47.09% 47.09% at 50.05% 52.75%, rgba(245, 240, 231, 0) 45%, #F5F0E7 100%)";

const Guide = (props: GuideProps) => {
  const { data } = props;
  const { heading, description, image } = data;
  const { faqs } = props;
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGSAP();
    const section = sectionRef.current;
    if (!section) return;
    const q = gsap.utils.selector(section);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "power4.out" },
        scrollTrigger: {
          trigger: section,
          start: "top 70%",
          toggleActions: "play none none reverse",
        },
      });

      tl.fromTo(
        q(".g-frame"),
        { clipPath: "inset(0% 100% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" },
        0,
      )
        .fromTo(
          q(".g-img"),
          { scale: 1.35, filter: "blur(10px)" },
          { scale: 1, filter: "blur(0px)", duration: 2.2 },
          0,
        )
        .fromTo(
          q(".g-line, .g-cursive"),
          { clipPath: "inset(-25% 100% -25% -10%)" },
          {
            // negative end insets so overflowing glyphs/swashes are never cut
            clipPath: "inset(-25% -25% -25% -10%)",
            duration: 1.2,
            ease: "power3.inOut",
            stagger: 0.2,
          },
          0.5,
        );

      // Description: line-by-line reveal (mobile + desktop copies; only one is visible)
      SplitText.create(q(".g-desc"), {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit: (self: { lines: Element[] }) =>
          gsap.fromTo(
            self.lines,
            { yPercent: 110 },
            {
              yPercent: 0,
              duration: 1,
              ease: "power3.out",
              stagger: 0.12,
              delay: 1.2,
              scrollTrigger: {
                trigger: section,
                start: "top 70%",
                toggleActions: "play none none reverse",
              },
            },
          ),
      });

      // Subtle scroll parallax on the image
      gsap.to(q(".g-parallax"), {
        yPercent: -6,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.2,
        },
      });
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <div className="bg-[#F5F0E7]">
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#F5F0E7] pb-12 lg:aspect-video lg:py-0"
    >
      {/* Oval room image: bleeds to the left edge of the screen */}
      <div className="relative mx-auto w-full max-w-160 px-0 lg:absolute lg:top-[16.5%] lg:left-0 lg:mx-0 lg:w-[65%] lg:max-w-none lg:px-0">
        <div className="g-parallax relative">
          <div className="g-frame">
            <Image
              src={image.src}
              alt={image.alt}
              width={1536}
              height={1024}
              priority
              className="g-img h-auto w-full select-none"
            />
          </div>
          {/* Radial fade into the section background (moves with the image) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-0.5"
            style={{ background: OVAL_FADE }}
          />
        </div>
      </div>

      {/* Heading + description */}
      <div className="relative z-10 mt-8 flex flex-col items-stretch px-6 text-left sm:px-8 md:mx-auto md:w-fit md:px-0 lg:absolute lg:top-[25%] lg:right-[5%] lg:left-[54%] lg:mx-0 lg:mt-0 lg:w-auto lg:items-stretch lg:px-0 lg:text-left">
        <h2 className="select-none">
          <span className="block whitespace-nowrap font-ramillas text-[clamp(15px,4.8vw,24px)] font-light uppercase leading-none text-primary sm:text-3xl md:text-[34px] lg:whitespace-normal lg:text-[36px]">
            <span className="g-line block">{heading.line1}</span>
          </span>
          <span className="mt-[0.6em] block font-ramillas text-[clamp(15px,4.8vw,24px)] font-light uppercase leading-none text-primary text-right sm:text-3xl md:text-[34px] lg:text-[36px] lg:translate-x-2">
            <span className="g-line block">{heading.line2}</span>
          </span>
          <span className="g-cursive -mt-[0.1em] block font-altesse text-[clamp(64px,22vw,96px)] leading-[1.15] text-secondary ml-[22%] sm:text-8xl md:ml-[28%] md:text-[104px] lg:ml-[34%] lg:text-[116px]">
            {heading.cursive}
          </span>
        </h2>
        <p className="g-desc mt-8 max-w-[320px] text-left font-jost text-sm font-normal leading-normal text-[#252824] md:max-w-[460px] lg:hidden">
          {description}
        </p>
      </div>
      <p className="g-desc absolute top-[68%] left-[65.4%] hidden max-w-[376px] font-jost text-[13px] font-normal leading-normal lg:leading-5.5 text-[#252824] lg:block">
        {description}
      </p>
    </section>
      <div className="relative pb-12 lg:-mt-[5vw] lg:pb-20 px-4">
        <CommonFaqs faqs={faqs} />
      </div>
    </div>
  );
};
export default Guide;
