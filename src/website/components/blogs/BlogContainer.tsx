"use client";
import { useState, useEffect, useRef } from "react";
import {
  BlogList,
  BlogPagination,
  BlogsApiResponse,
} from "@/website/types/Blogs";
import { CommonHeading } from "@/website/types/CommonTypes";
import { apiGet } from "@/website/utils/apiGet";
import { ScrollTrigger, registerGSAP } from "@/website/utils/gsap";
import BlogFlexCards from "./BlogFlexCards";
import BlogGridCard from "./BlogGridCard";
import SectionHeader from "./SectionHeader";

export interface BlogSectionDataProps {
  heading: CommonHeading;
  files?: {
    desktop: string;
  };
  alt?: string;
}

interface BlogContainerProps {
  section: BlogSectionDataProps;
  blogList: BlogList;
  pagination?: BlogPagination;
}

export default function BlogContainer({
  section,
  blogList: initialBlogList,
  pagination: initialPagination,
}: BlogContainerProps) {
  const [blogs, setBlogs] = useState<BlogList>(initialBlogList);
  const [paginationState, setPaginationState] = useState<
    BlogPagination | undefined
  >(initialPagination);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Reset local state when props change (adjust state during render, no effect needed)
  const [prevBlogList, setPrevBlogList] = useState(initialBlogList);
  const [prevPagination, setPrevPagination] = useState(initialPagination);
  if (initialBlogList !== prevBlogList) {
    setPrevBlogList(initialBlogList);
    setBlogs(initialBlogList);
  }
  if (initialPagination !== prevPagination) {
    setPrevPagination(initialPagination);
    setPaginationState(initialPagination);
  }

  const handleLoadMore = async () => {
    if (isLoadingMore || !paginationState?.hasNextPage) return;
    const nextPage = (paginationState.page || 1) + 1;
    setIsLoadingMore(true);

    try {
      const limit = paginationState?.limit || 4;
      const res = await apiGet<BlogsApiResponse>("website/blogs", {
        params: { page: nextPage, limit },
      });

      if (res?.data && res.data.length > 0) {
        setBlogs((prev) => [...prev, ...res.data]);
      }

      if (res?.pagination) {
        setPaginationState(res.pagination);
      } else {
        setPaginationState((prev) =>
          prev ? { ...prev, page: nextPage, hasNextPage: false } : undefined,
        );
      }
    } catch (err) {
      console.error("Failed to load more blogs:", err);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const [activeLayout, setActiveLayout] = useState<"staggered" | "grid">(
    "staggered",
  );
  const cardsWrapperRef = useRef<HTMLDivElement>(null);

  const handleLayoutChange = (layout: "staggered" | "grid") => {
    if (layout === activeLayout) return;
    setActiveLayout(layout);
  };

  // Recalculate ScrollTrigger markers, pin-spacers, and Lenis scroll limits on layout change
  useEffect(() => {
    registerGSAP();

    const recalculateLayout = () => {
      ScrollTrigger.refresh();
      if (typeof window !== "undefined") {
        window.lenisInstance?.resize();
        window.dispatchEvent(new Event("resize"));

        // If current scroll position exceeds the new page limit, clamp smoothly
        const maxScroll = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight,
        );
        if (window.scrollY > maxScroll) {
          if (window.lenisInstance) {
            window.lenisInstance.scrollTo(maxScroll, { immediate: true });
          } else {
            window.scrollTo(0, maxScroll);
          }
        }
      }
    };

    // Trigger across animation frames and timeout to ensure the new layout has mounted and painted
    const rafId = requestAnimationFrame(recalculateLayout);
    const timerId = setTimeout(recalculateLayout, 80);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    };
  }, [activeLayout]);

  // Continuously observe cards container height changes (e.g. images loading, layout shifts)
  useEffect(() => {
    const el = cardsWrapperRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    let rafId: number;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        if (typeof window !== "undefined") {
          window.lenisInstance?.resize();
        }
      });
    });

    ro.observe(el);

    return () => {
      ro.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section className="pt-33 lg:pt-45 pb-26 overflow-clip z-2 relative bg-[#F5F0E7]/85">
      <SectionHeader
        data={section}
        activeLayout={activeLayout}
        handleLayoutChange={handleLayoutChange}
      />

      <div className="app-container">
        {/* Dynamic Cards Container (Alternating Flex vs Grid) */}
        <div ref={cardsWrapperRef} key={activeLayout} className="w-full">
          {activeLayout === "staggered" ? (
            <BlogFlexCards
              blogList={blogs}
              hasMore={Boolean(paginationState?.hasNextPage)}
              isLoading={isLoadingMore}
              onLoadMore={handleLoadMore}
            />
          ) : (
            <BlogGridCard
              blogList={blogs}
              hasMore={Boolean(paginationState?.hasNextPage)}
              isLoading={isLoadingMore}
              onLoadMore={handleLoadMore}
            />
          )}
        </div>
      </div>
    </section>
  );
}
