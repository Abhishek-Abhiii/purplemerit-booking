import React from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant =
  | "neutral"
  | "violet"
  | "warning"
  | "success"
  | "danger"
  | "live";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  icon?: React.ReactNode;
}

const variantMap: Record<BadgeVariant, string> = {
  neutral: "bg-[#f1f0ec] text-[#353241]",
  violet: "bg-[#e7defd] text-[#613584]",
  warning: "bg-[#ffe8cc] text-[#8a4b00]",
  success: "bg-[#c6ede5] text-[#146b53]",
  danger: "bg-[#fde8e8] text-[#9c2226]",
  live: "bg-[#fde8e8] text-[#9c2226]",
};

export function Badge({
  variant = "neutral",
  icon,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-[10px] py-[3px] text-[12px] font-medium leading-[16px] whitespace-nowrap",
        variantMap[variant],
        className
      )}
      {...props}
    >
      {variant === "live" && (
        <span
          aria-hidden="true"
          className="inline-block size-1.5 rounded-full bg-[#e5484d] animate-pulse"
        />
      )}
      {icon}
      <span>{children}</span>
    </span>
  );
}

