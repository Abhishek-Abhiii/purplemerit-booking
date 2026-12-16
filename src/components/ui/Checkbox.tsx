"use client";

import React, { useId } from "react";
import { ASSETS } from "@/lib/assets";
import { cn } from "@/lib/cn";

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
  size?: "sm" | "md";
  className?: string;
}

export function Checkbox({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  size = "md",
  className,
}: CheckboxProps) {
  const id = useId();
  const boxSize = size === "sm" ? "size-[18px]" : "size-[20px]";

  return (
    <label
      htmlFor={id}
      className={cn(
        "inline-flex items-start gap-[10px] select-none",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
        className
      )}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          "mt-[1px] inline-flex shrink-0 items-center justify-center rounded-[5px] border transition-colors",
          boxSize,
          checked
            ? "border-[#18171d] bg-[#18171d]"
            : "border-[#c0bebc] bg-white hover:border-[#353241]"
        )}
      >
        {checked && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={ASSETS.icons.checkInverse}
            alt=""
            className="size-[12px]"
          />
        )}
      </span>
      {(label || description) && (
        <span className="flex flex-col">
          {label && (
            <span className="text-[14px] leading-[18px] text-[#353241]">
              {label}
            </span>
          )}
          {description && (
            <span className="mt-0.5 text-[12px] leading-[16px] text-[#6c6c77]">
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  );
}

