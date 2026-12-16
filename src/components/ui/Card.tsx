import React from "react";
import { cn } from "@/lib/cn";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md" | "lg";
  shadow?: "none" | "sm" | "md";
}

const paddingMap = {
  none: "",
  sm: "p-4",
  md: "p-[21px]",
  lg: "p-6",
};

const shadowMap = {
  none: "",
  sm: "shadow-[0px_4px_16px_0px_rgba(0,0,0,0.06)]",
  md: "shadow-[0px_4px_12px_0px_rgba(0,0,0,0.08)]",
};

export function Card({
  padding = "md",
  shadow = "none",
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-[16px] border border-[#e2e0e6] bg-white",
        paddingMap[padding],
        shadowMap[shadow],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

