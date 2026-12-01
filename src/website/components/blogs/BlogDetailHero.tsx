"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap, registerGSAP, SplitText } from "@/website/utils/gsap";
import Breadcrumbs, {
  BreadcrumbItem,
} from "@/website/components/common/Breadcrumbs";

export type { BreadcrumbItem };

export interface BlogDetailHeroProps {
  title: string;
  files: {
    deskopImage: string;
    mobileImage: string;
    poster?: string;
  };
  alt: string;
  breadcrumbs?: BreadcrumbItem[];
}

export default function BlogDetailHero({ ...props }: BlogDetailHeroProps) {
  const { title, files, alt, breadcrumbs } = props;
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  const breadCrumbRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingRef1 = useRef<HTMLHeadingElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);

  const breadcrumbList: BreadcrumbItem[] =
    breadcrumbs && breadcrumbs.length > 0
      ? breadcrumbs
      : [
          { label: "Home", href: "/" },
          { label: "blogs", href: "/blogs" },
          { label: "Blog Details" },
        ];

  useEffect(() => {
    registerGSAP();

    let mainSplit: SplitText | null = null;
    let subSplit: SplitText | null = null;

    const ctx = gsap.context(() => {
      // Tagline animation
      gsap.from(breadCrumbRef.current, {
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
          type: "words,chars",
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
          type: "words,chars",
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

      // Description animation
      gsap.from(descriptionRef.current, {
        y: 50,
        opacity: 0,
        duration: 1,
        delay: 0.6,
        ease: "power3.out",
      });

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
      ctx.revert();
    };
  }, []);

  return (
    <section className="w-full pt-14 lg:pt-35" ref={containerRef}>
      <div className="app-container">
        <div className="h-px bg-[#183C3533]/80 w-full  mt-10 lg:mt-0 mb-10 lg:mb-20" />
        <Breadcrumbs ref={breadCrumbRef} items={breadcrumbList} />
        <div className="lg:w-[80%]">
          <h1
            ref={headingRef}
            className="common-hero-heading font-ramillas text-2xl lg:text-4xl text-[#252824] uppercase font-normal leading-tight"
          >
            {title}
          </h1>
        </div>
      </div>
      <div ref={imageRef} className="relative w-full h-[45vh] lg:h-117.5 mt-8">
        <>
          <Image
            src={files.deskopImage}
            alt={alt}
            fill
            priority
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
      </div>
    </section>
  );
}
