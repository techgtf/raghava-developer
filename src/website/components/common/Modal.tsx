"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { stopLenis, startLenis } from "@/website/components/SmoothScroll";
import { fontVariables } from "@/website/fonts/fonts";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  overlayClassName?: string;
  showCloseButton?: boolean;
  closeButtonClassName?: string;
  closeOnBackdropClick?: boolean;
  closeOnEscape?: boolean;
}

const emptySubscribe = () => () => {};

export default function Modal({
  isOpen,
  onClose,
  children,
  className = "",
  overlayClassName = "",
  showCloseButton = true,
  closeButtonClassName = "",
  closeOnBackdropClick = false,
  closeOnEscape = true,
}: ModalProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  // Lock scrolling via Lenis and listen for Escape key when open
  useEffect(() => {
    if (!isOpen) return;

    // Freeze smooth scrolling
    stopLenis();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (closeOnEscape && e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      // Resume smooth scrolling
      startLenis();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeOnEscape, onClose]);

  if (!isOpen || !mounted) return null;

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      className={`fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 ${fontVariables} font-sans ${overlayClassName}`.trim()}
      onClick={closeOnBackdropClick ? onClose : undefined}
    >
      <div
        className={`relative w-full max-w-5xl rounded-lg overflow-hidden shadow-2xl ${className}`.trim()}
        onClick={(e) => e.stopPropagation()}
      >
        {showCloseButton && (
          <button
            type="button"
            onClick={onClose}
            className={`absolute top-4 right-4 z-10 text-white/80 hover:text-white bg-black/50 hover:bg-black/80 rounded-full w-10 h-10 flex items-center justify-center transition-colors cursor-pointer ${closeButtonClassName}`.trim()}
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        )}
        {children}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
