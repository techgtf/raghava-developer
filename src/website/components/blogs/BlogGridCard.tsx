"use client";
import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { BlogItem } from "@/website/types/Blogs";
import { gsap, registerGSAP } from "@/website/utils/gsap";
import { getTrimmedText } from "@/website/utils/getTrimmedText";
import LoadMoreArrow from "./LoadMoreArrow";
import { formatBlogDate } from "@/website/utils/dateFormat";

export interface BlogGridCardProps {
  blogList: BlogItem[];
  hasMore?: boolean;
  isLoading?: boolean;
  onLoadMore?: () => void;
}

export default function BlogGridCard({
  blogList,
  hasMore,
  isLoading,
  onLoadMore,
}: BlogGridCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGSAP();

    const ctx = gsap.context(() => {
      const cards =
        containerRef.current?.querySelectorAll<HTMLElement>(".blog-card-item");
      if (!cards || cards.length === 0) return;

      cards.forEach((card, index) => {
        const colIndex = index % 3;
        const img = card.querySelector<HTMLElement>(".blog-card-img");

        const tl = gsap.timeline({
          delay: colIndex * 0.12,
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
            duration: 1.1,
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
    <div ref={containerRef} className="w-full">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 lg:gap-x-10 lg:gap-y-16">
        {blogList.map((item, index) => {
          const imgSrc = item.files?.blogImage || "/blogs/bloglist/1.webp";
          const blogHref = item.slug ? `/blogs/${item.slug}` : "#";
          const shortDesc =
            item.description?.short || item.shortDescription || "";
          const formattedDate = formatBlogDate(item.dateAt);

          return (
            <article
              key={item.id || index}
              className="blog-card-item flex flex-col group will-change-[clip-path,transform]"
            >
              {/* Image */}
              <Link
                href={blogHref}
                className="relative aspect-[4/5] w-full overflow-hidden bg-black/5 block"
              >
                <Image
                  src={imgSrc}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="blog-card-img object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              </Link>

              {/* Content */}
              <div className="flex flex-col pt-5">
                <span className="font-jost text-[11px] lg:text-xs uppercase tracking-[0.2em] text-[#BFA888] mb-2.5 block">
                  {formattedDate}
                </span>

                <h2 className="font-ramillas text-lg sm:text-xl lg:text-[22px] text-primary font-normal leading-snug line-clamp-2 mb-3 hover:text-secondary transition-colors duration-300">
                  <Link href={blogHref}>{item.title}</Link>
                </h2>

                <p className="font-jost text-xs sm:text-[13px] text-[#252824]/75 font-light leading-relaxed line-clamp-2 mb-4">
                  {getTrimmedText({ text: shortDesc, length: 35 })}
                </p>

                <div>
                  <Link
                    href={blogHref}
                    className="group/btn inline-flex items-center gap-1.5 text-[11px] lg:text-xs font-jost uppercase tracking-[0.2em] text-primary pb-0.5 border-b border-primary/30 hover:border-primary hover:text-secondary transition-all duration-300"
                  >
                    <span>READ MORE</span>
                    <span className="transition-transform duration-300 group-hover/btn:translate-x-1">
                      →
                    </span>
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Load More Button */}
      {hasMore && (
        <div className="flex justify-end pt-12 lg:pt-16">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={isLoading}
            className="group font-jost text-[13px] font-normal uppercase text-primary hover:text-primary/70 transition-colors duration-300 flex items-center gap-2 cursor-pointer pb-1 tracking-[1px] border-b border-transparent hover:border-primary/40 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "LOADING..." : "LOAD MORE"}{" "}
            <LoadMoreArrow />
          </button>
        </div>
      )}
    </div>
  );
}
