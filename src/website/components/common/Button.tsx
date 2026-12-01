import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export type ButtonVariant =
  | "white"
  | "primary"
  | "secondary"
  | "dark"
  | "black"
  | "default";

export interface ButtonProps {
  children?: React.ReactNode;
  label?: string;
  href?: string;
  onClick?: (
    e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>,
  ) => void;
  type?: "button" | "submit" | "reset";
  className?: string;
  wrapperClassName?: string;
  variant?: ButtonVariant;
  textColor?: string;
  showArrow?: boolean;
  arrowIcon?: React.ReactNode;
  showUnderline?: boolean;
  underlineClassName?: string;
  disabled?: boolean;
  target?: string;
  rel?: string;
  ariaLabel?: string;
  iconInvert?: string;
}

const variantTextColors: Record<ButtonVariant, string> = {
  white: "text-white",
  primary: "text-primary",
  secondary: "text-secondary",
  dark: "text-[#252824]",
  black: "text-black",
  default: "text-inherit",
};

export default function Button({
  children,
  label,
  href,
  onClick,
  type = "button",
  className = "",
  wrapperClassName = "",
  variant = "white",
  textColor,
  showArrow = true,
  arrowIcon,
  showUnderline = false,
  underlineClassName = "",
  disabled = false,
  target,
  rel,
  ariaLabel,
  iconInvert = "",
}: ButtonProps) {
  const contentText = children || label;
  const colorClass = textColor || variantTextColors[variant] || "text-white";

  const interactiveClasses =
    `group inline-flex items-center gap-2 font-jost text-xs sm:text-[16px] uppercase font-[400] transition-opacity hover:opacity-75 ${colorClass} ${className}`.trim();

  const arrow = showArrow && (
    <span className="inline-block transition-transform duration-300 group-hover:translate-x-1.5 text-base sm:text-lg">
      {arrowIcon ?? (
        <img src={"/btn-arrow.svg"} alt="arrow" className={`${iconInvert}`} />
      )}
    </span>
  );

  const innerContent = (
    <>
      <span>{contentText}</span>
      {arrow}
    </>
  );

  const element = href ? (
    <Link
      href={href}
      className={interactiveClasses}
      target={target}
      rel={rel}
      aria-label={ariaLabel}
      onClick={onClick}
    >
      {innerContent}
    </Link>
  ) : (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={interactiveClasses}
      aria-label={ariaLabel}
    >
      {innerContent}
    </button>
  );

  if (showUnderline) {
    return (
      <div
        className={`inline-flex flex-col items-start ${wrapperClassName}`.trim()}
      >
        {element}
        <span
          className={`h-[0.8px] bg-secondary w-full block mt-2 ${underlineClassName}`.trim()}
        />
      </div>
    );
  }

  return element;
}
