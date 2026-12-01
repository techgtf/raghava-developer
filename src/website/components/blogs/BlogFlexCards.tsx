"use client";
import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { BlogItem } from "@/website/types/Blogs";
import { gsap, registerGSAP } from "@/website/utils/gsap";
import { getTrimmedText } from "@/website/utils/getTrimmedText";
import LoadMoreArrow from "./LoadMoreArrow";
import { formatBlogDate } from "@/website/utils/dateFormat";
import SectionBgVdo from "../common/SectionBgVdo";

export interface BlogFlexCardsProps {
  blogList: BlogItem[];
  hasMore?: boolean;
  isLoading?: boolean;
  onLoadMore?: () => void;
}

export default function BlogFlexCards({
  blogList,
  hasMore,
  isLoading,
  onLoadMore,
}: BlogFlexCardsProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGSAP();

    const ctx = gsap.context(() => {
      const cards =
        containerRef.current?.querySelectorAll<HTMLElement>(".blog-card-item");
      if (!cards || cards.length === 0) return;

      cards.forEach((card) => {
        const img = card.querySelector<HTMLElement>(".blog-card-img");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            once: true,
          },
          onComplete: () => {
            gsap.set(card, { clearProps: "clipPath" });
            if (img) gsap.set(img, { clearProps: "transform" });
          },
        });

        tl.fromTo(
          card,
          {
            clipPath: "inset(0% 0% 100% 0%)",
            opacity: 0,
            y: -30,
          },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            y: 0,
            duration: 1.15,
            ease: "power3.inOut",
          },
          0,
        );

        if (img) {
          tl.fromTo(
            img,
            { scale: 1.12 },
            {
              scale: 1,
              duration: 1.3,
              ease: "power3.out",
            },
            0,
          );
        }
      });
    }, containerRef);

    return () => ctx.revert();
  }, [blogList]);

  return (
    <div
      ref={containerRef}
      className="w-full flex flex-col gap-8 lg:gap-2.5 max-w-[994px] mx-auto"
    >
      {blogList.map((item, index) => {
        const isEven = index % 2 === 0;
        const imgSrc = item.files?.blogImage || "/blogs/bloglist/1.webp";
        const blogHref = item.slug ? `/blogs/${item.slug}` : "#";
        const shortDesc =
          item.description?.short || item.shortDescription || "";
        const formattedDate = formatBlogDate(item.dateAt);

        return (
          <div key={item.id || index} className="relative">
            <div
              className={`absolute top-[15%] opacity-16 -z-1 pointer-events-none hidden lg:block ${
                !isEven
                  ? "left-[calc(50%-50vw)] -translate-x-1/4 -rotate-30"
                  : "right-[calc(50%-50vw)] translate-x-1/4 rotate-30 -scale-x-100"
              }`}
            >
              <SectionBgVdo />
            </div>
            <article
              className={`blog-card-item flex flex-col ${
                isEven ? "lg:flex-row" : "lg:flex-row-reverse"
              } items-center justify-between gap-8 lg:gap-0 will-change-[clip-path,transform]`}
            >
              {/* Image Container */}
              <div
                className={`w-full lg:w-1/2 ${!isEven && "flex justify-end mr-auto"}`}
              >
                <Link
                  href={blogHref}
                  className="group block relative w-full max-w-[380px] h-100 lg:h-[530px] overflow-hidden bg-black/5"
                >
                  <Image
                    src={imgSrc}
                    alt={item.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="blog-card-img object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                </Link>
              </div>

              {/* Content Container */}
              <div className="w-full lg:w-1/2 flex flex-col">
                <div
                  className={`w-full lg:max-w-[494px] ${isEven ? "lg:pl-0" : "lg:pr-2"}`}
                >
                  <span className="font-jost text-xs uppercase tracking-[1px] text-[#C89C50] mb-3 sm:mb-6 block">
                    {formattedDate}
                  </span>

                  <h2 className="font-ramillas text-2xl lg:text-[28px] text-primary font-light  mb-8 hover:text-secondary transition-colors duration-300">
                    <Link href={blogHref}>{item.title}</Link>
                  </h2>

                  <p className="font-jost lg:max-w-[394px] text-xs sm:text-sm text-primary font-light leading-relaxed mb-8">
                    {getTrimmedText({ text: shortDesc, length: 35 })}
                  </p>

                  <div>
                    <Link
                      href={blogHref}
                      className="group/btn inline-flex items-center gap-2 text-[11px] lg:text-xs font-jost uppercase tracking-[0.22em] text-primary pb-1 border-b border-primary/30 hover:border-primary hover:text-secondary transition-all duration-300"
                    >
                      <span>READ MORE</span>
                      <span className="transition-transform duration-300 group-hover/btn:translate-x-1">
                        →
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          </div>
        );
      })}

      {/* Load More Button */}
      {hasMore && (
        <div className="flex justify-end pt-4 lg:pt-8">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={isLoading}
            className="group font-jost text-xs font-normal uppercase text-primary hover:text-primary/70 transition-colors duration-300 flex items-center gap-2 cursor-pointer pb-1 tracking-[1px] border-b border-transparent hover:border-primary/40 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "LOADING..." : "LOAD MORE"} <LoadMoreArrow />
          </button>
        </div>
      )}
    </div>
  );
}
