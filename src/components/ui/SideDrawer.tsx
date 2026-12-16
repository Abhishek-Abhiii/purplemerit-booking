"use client";

import React, { useEffect } from "react";
import { cn } from "@/lib/cn";

export interface SideDrawerProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export function SideDrawer({
  open,
  onClose,
  children,
  footer,
  className,
}: SideDrawerProps) {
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
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/35 backdrop-blur-[1px]"
      />
      <aside
        className={cn(
          "relative z-10 flex h-full w-full max-w-[500px] flex-col border-l border-[#e2e0e6] bg-white shadow-[-8px_0px_32px_rgba(0,0,0,0.12)]",
          className
        )}
      >
        <div className="flex-1 overflow-y-auto p-[28px]">{children}</div>
        {footer && (
          <div className="border-t border-[#f0eeeb] bg-white px-[28px] py-[18px]">
            {footer}
          </div>
        )}
      </aside>
    </div>
  );
}

