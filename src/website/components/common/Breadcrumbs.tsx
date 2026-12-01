import React, { forwardRef } from "react";
import Link from "next/link";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
  listClassName?: string;
  itemClassName?: string;
  activeItemClassName?: string;
  linkClassName?: string;
  separatorClassName?: string;
  separator?: React.ReactNode;
}

const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(
  (
    {
      items,
      className = "mb-7 lg:mb-6",
      listClassName,
      itemClassName,
      activeItemClassName,
      linkClassName,
      separatorClassName,
      separator = "/",
    },
    ref,
  ) => {
    if (!items || items.length === 0) return null;

    return (
      <nav ref={ref} aria-label="Breadcrumb" className={className}>
        <ol
          className={
            listClassName ||
            "flex items-center flex-wrap gap-2 sm:gap-2.5 font-ramillas text-xs sm:text-sm lg:text-base font-normal uppercase tracking-wider text-primary"
          }
        >
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li
                key={index}
                className={`inline-flex items-center gap-2 sm:gap-2.5 ${itemClassName || ""}`}
              >
                {item.href && !isLast ? (
                  <Link
                    href={item.href}
                    className={
                      linkClassName ||
                      "text-primary/70 hover:text-primary transition-colors duration-200"
                    }
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    className={
                      isLast
                        ? activeItemClassName || "text-primary font-medium"
                        : "text-primary/70"
                    }
                    aria-current={isLast ? "page" : undefined}
                  >
                    {item.label}
                  </span>
                )}
                {!isLast && (
                  <span
                    className={
                      separatorClassName ||
                      "text-primary/40 select-none font-light"
                    }
                    aria-hidden="true"
                  >
                    {separator}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  },
);

Breadcrumbs.displayName = "Breadcrumbs";

export default Breadcrumbs;
