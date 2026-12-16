"use client";

import React, { useId } from "react";
import { ASSETS } from "@/lib/assets";
import { cn } from "@/lib/cn";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  options: SelectOption[];
  label?: string;
  size?: "sm" | "md";
  leftIcon?: React.ReactNode;
}

export function Select({
  options,
  label,
  size = "sm",
  leftIcon,
  className,
  id,
  ...props
}: SelectProps) {
  const generatedId = useId();
  const selectId = id || generatedId;

  return (
    <div className="inline-flex flex-col gap-1">
      {label && (
        <label
          htmlFor={selectId}
          className="text-[13px] font-medium text-[#5f5f69]"
        >
          {label}
        </label>
      )}
      <div className="relative inline-flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-[12px] flex items-center">
            {leftIcon}
          </span>
        )}
        <select
          id={selectId}
          className={cn(
            "appearance-none rounded-[8px] border border-[#e2e0e6] bg-white pr-[30px] text-[13px] font-medium text-[#353241] transition-colors hover:border-[#c0bebc] focus:border-[#592eff] focus:outline-none focus:ring-2 focus:ring-[#592eff]/15 cursor-pointer",
            size === "sm" ? "h-[32px]" : "h-[39px]",
            leftIcon ? "pl-[34px]" : "pl-[11px]",
            className
          )}
          {...props}
        >
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              disabled={opt.disabled}
            >
              {opt.label}
            </option>
          ))}
        </select>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={ASSETS.icons.caretDown}
          alt=""
          className="pointer-events-none absolute right-[10px] size-[12px] opacity-80"
        />
      </div>
    </div>
  );
}

