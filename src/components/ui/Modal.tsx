"use client";

import React, { useEffect } from "react";
import { cn } from "@/lib/cn";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  maxWidthClassName?: string;
  hideCloseButton?: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClassName = "max-w-[560px]",
  hideCloseButton = false,
  children,
  footer,
  className,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
      />
      <div
        className={cn(
          "relative z-10 w-full rounded-[16px] border border-[#e2e0e6] bg-white p-[28px] shadow-[0px_12px_36px_rgba(0,0,0,0.16)] max-h-[90vh] overflow-y-auto",
          maxWidthClassName,
          className
        )}
      >
        {(title || !hideCloseButton) && (
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              {title && (
                <h2 className="text-[20px] font-semibold leading-[26px] text-[#353241]">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="mt-1 text-[13px] leading-[18px] text-[#5f5f69]">
                  {subtitle}
                </p>
              )}
            </div>
            {!hideCloseButton && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-[8px] text-[16px] text-[#5f5f69] hover:bg-[#f0eeeb] hover:text-[#353241] cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
        )}
        <div className={cn(title || !hideCloseButton ? "mt-5" : "")}>
          {children}
        </div>
        {footer && (
          <div className="mt-6 flex items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

