import React from "react";
import { ASSETS } from "@/lib/assets";
import { cn } from "@/lib/cn";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface AvatarProps {
  src?: string | null;
  name?: string;
  size?: AvatarSize;
  tone?: "dark" | "violet" | "neutral";
  online?: boolean;
  className?: string;
}

const sizeClasses: Record<AvatarSize, string> = {
  xs: "size-[24px] text-[11px]",
  sm: "size-[32px] text-[12px]",
  md: "size-[40px] text-[14px]",
  lg: "size-[52px] text-[18px]",
  xl: "size-[90px] text-[24px]",
};

const toneClasses = {
  dark: "bg-[#2b2b2b] text-white",
  violet: "bg-[#e5deeb] text-[#613584]",
  neutral: "bg-[#d9d9d9] text-[#353241]",
};

function getInitials(name?: string): string {
  if (!name) return "";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export function Avatar({
  src,
  name,
  size = "sm",
  tone = "dark",
  online,
  className,
}: AvatarProps) {
  const initials = getInitials(name);

  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full overflow-hidden font-semibold select-none",
        sizeClasses[size],
        !src && (initials ? toneClasses[tone] : "bg-[#d9d9d9]"),
        className
      )}
      aria-label={name || "User avatar"}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name || "Avatar"}
          className="size-full object-cover"
        />
      ) : initials ? (
        <span>{initials}</span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={ASSETS.icons.userDefault}
          alt=""
          className="size-1/2 object-contain"
        />
      )}
      {typeof online === "boolean" && (
        <span
          aria-hidden="true"
          className={cn(
            "absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-white",
            online ? "bg-[#339933]" : "bg-[#929292]"
          )}
        />
      )}
    </div>
  );
}

