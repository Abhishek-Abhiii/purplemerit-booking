"use client";

import React from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "accent"
  | "secondary"
  | "danger"
  | "ghost";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#18171d] text-white hover:bg-[#2a2933] border border-transparent",
  accent:
    "bg-[#592eff] text-white hover:bg-[#4922e0] border border-transparent",
  secondary:
    "bg-[#fafaf8] text-[#353241] hover:bg-[#f1f0ec] border border-[#e2e0e6]",
  danger:
    "bg-[#e5484d] text-white hover:bg-[#cf3a3f] border border-transparent",
  ghost:
    "bg-transparent text-[#5f5f69] hover:bg-[#f0eeeb] hover:text-[#353241] border border-transparent",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-[34px] px-[14px] text-[13px] rounded-[8px] gap-[6px]",
  md: "h-[40px] px-[18px] text-[14px] rounded-[8px] gap-[8px]",
  lg: "h-[48px] px-[24px] text-[16px] rounded-[8px] gap-[10px]",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      fullWidth = false,
      loading = false,
      disabled,
      leftIcon,
      rightIcon,
      className,
      children,
      type = "button",
      ...props
    },
    ref
  ) {
    const isDisabled = Boolean(disabled || loading);

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(
          "inline-flex items-center justify-center font-semibold leading-[24px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#592eff] focus-visible:ring-offset-1 cursor-pointer select-none whitespace-nowrap",
          sizeClasses[size],
          isDisabled
            ? "bg-[#e5e5e8] text-[#a6a6ad] border border-transparent cursor-not-allowed hover:bg-[#e5e5e8]"
            : variantClasses[variant],
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {loading ? (
          <span
            aria-hidden="true"
            className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        ) : (
          leftIcon
        )}
        <span>{children}</span>
        {!loading && rightIcon}
      </button>
    );
  }
);

