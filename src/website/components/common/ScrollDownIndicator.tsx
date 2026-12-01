"use client";

import React from "react";

export interface ScrollDownIndicatorProps {
  text?: string;
  color?: string;
  position?: string;
  className?: string;
  iconType?: "arrow" | "line" | "mouse" | "none";
  onClick?: () => void;
}

export default function ScrollDownIndicator({
  text = "keep scrolling",
  color = "text-white",
  position = "bottom-6 left-0 right-0 z-[11]",
  className = "",
  iconType = "arrow",
  onClick,
}: ScrollDownIndicatorProps) {
  const isInteractive = Boolean(onClick);

  return (
    <div
      onClick={onClick}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      className={`absolute ${position} flex flex-col items-center justify-center gap-1.5 select-none  ${color} ${
        isInteractive
          ? "cursor-pointer pointer-events-auto"
          : "pointer-events-none"
      } ${className}`}
    >
      {text && (
        <span className="font-jost text-[10px] sm:text-[11px] uppercase tracking-[1px] font-normal opacity-85">
          {text}
        </span>
      )}

      {iconType === "arrow" && (
        <svg
          className="w-3.5 h-3.5 animate-bounce stroke-current opacity-85 will-change-transform"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="1.75"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      )}

      {iconType === "line" && (
        <div className="w-[1px] h-5 bg-current/25 relative overflow-hidden rounded-full">
          <div className="w-full h-2 bg-current rounded-full animate-bounce will-change-transform" />
        </div>
      )}

      {iconType === "mouse" && (
        <div className="w-3.5 h-5.5 rounded-full border border-current/80 flex justify-center pt-1">
          <span className="w-0.5 h-1.5 rounded-full bg-current animate-bounce will-change-transform" />
        </div>
      )}
    </div>
  );
}

// Export KeepScrolling alias for versatility
export { ScrollDownIndicator as KeepScrolling };
