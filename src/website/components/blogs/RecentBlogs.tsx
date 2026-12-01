"use client";
import { BlogList } from "@/website/types/Blogs";
import { formatBlogDate } from "@/website/utils/dateFormat";
import { getTrimmedText } from "@/website/utils/getTrimmedText";
import { registerGSAP, gsap } from "@/website/utils/gsap";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

interface Props {
  data: BlogList;
}

export default function RecentBlogs({ data }: Props) {
  const gridContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGSAP();

    const ctx = gsap.context(() => {
      const cards = gridContainerRef.current?.querySelectorAll<HTMLElement>(
        ".recent-blog-card-item",
      );
      if (!cards || cards.length === 0) return;

      cards.forEach((card, index) => {
        const colIndex = index % 3;
        const img = card.querySelector<HTMLElement>(".recent-blog-card-img");

        const tl = gsap.timeline({
          delay: colIndex * 0.12,
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            toggleActions: "play none none reverse",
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
    }, gridContainerRef);

    return () => ctx.revert();
  }, [data]);

  return (
    <div className="py-18 lg:py-26">
      <div className="app-container">
        <div
          className="py-[0.5px]"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(24, 60, 53, 0) 0%, rgba(24, 60, 53, 0.2) 50%, rgba(24, 60, 53, 0) 100%)",
          }}
        />
        <div className="py-10" />
        <h2 className="font-ramillas text-center text-2xl lg:text-[2rem] uppercase text-primary font-light leading-snug tracking-wide mb-8 lg:mb-12">
          {"Recent Blogs"}
        </h2>
        <div
          ref={gridContainerRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 lg:gap-x-10 lg:gap-y-16"
        >
          {data.map((item, index) => {
            const imgSrc = item.files?.blogImage || "/blogs/bloglist/1.webp";
            const blogHref = item.slug ? `/blogs/${item.slug}` : "#";

            return (
              <article
                key={item.id || index}
                className="recent-blog-card-item flex flex-col group will-change-[clip-path,transform]"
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
                    className="recent-blog-card-img object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                </Link>

                {/* Content */}
                <div className="flex flex-col pt-5">
                  <span className="font-jost font-medium text-xs uppercase tracking-[1px] text-[#C89C50] mb-2.5 block">
                    {formatBlogDate(item.dateAt)}
                  </span>

                  <h2 className="font-ramillas text-lg sm:text-xl lg:text-[22px] text-primary font-normal leading-snug line-clamp-2 mb-3 hover:text-secondary transition-colors duration-300">
                    <Link href={blogHref}>{item.title}</Link>
                  </h2>

                  <p className="font-jost text-xs sm:text-[13px] text-primary font-light leading-normal lg:leading-[22px] line-clamp-2 mb-4">
                    {getTrimmedText({
                      text:
                        item.description?.short || item.shortDescription || "",
                      length: 35,
                    })}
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
      </div>
    </div>
  );
}
