import React from "react";

export interface WatermarkProps {
  text?: string;
  label?: string;
  children?: React.ReactNode;
  color?: string;
  colorClassName?: string;
  position?: string;
  positionClassName?: string;
  className?: string;
  style?: React.CSSProperties;
}

export default function Watermark({
  text,
  label,
  children,
  color,
  colorClassName,
  position,
  positionClassName,
  className = "",
  style,
}: WatermarkProps) {
  const content = children ?? text ?? label ?? "";

  if (!content) return null;

  const resolvedColor = color || colorClassName || "text-white/80";
  const resolvedPosition =
    position || positionClassName || "bottom-4 right-4 sm:bottom-2 sm:right-2";

  return (
    <div
      style={style}
      className={`absolute ${resolvedPosition} ${resolvedColor} z-20 pointer-events-none select-none font-jost text-[9px] sm:text-[10px] md:text-[11px] uppercase tracking-[1.5px] font-light ${className}`.trim()}
      aria-hidden="true"
    >
      <span>{content}</span>
    </div>
  );
}
