"use client";

import React from "react";
import { ASSETS } from "@/lib/assets";
import { cn } from "@/lib/cn";

export interface ToastProps {
  open: boolean;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
  variant?: "success" | "info";
  className?: string;
}

export function Toast({
  open,
  message,
  actionLabel,
  onAction,
  onDismiss,
  variant = "success",
  className,
}: ToastProps) {
  if (!open) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed bottom-6 left-1/2 z-50 -translate-x-1/2 flex items-center gap-3 rounded-[10px] bg-[#18171d] px-4 py-2.5 text-[14px] text-white shadow-[0px_8px_24px_rgba(0,0,0,0.2)]",
        className
      )}
    >
      {variant === "success" && (
        <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#339933]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ASSETS.icons.checkInverse}
            alt=""
            className="size-3"
          />
        </span>
      )}
      <span className="whitespace-nowrap">{message}</span>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="ml-1 font-semibold text-[#e7defd] hover:underline cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="ml-1 text-white/70 hover:text-white cursor-pointer text-[13px]"
        >
          ✕
        </button>
      )}
    </div>
  );
}

