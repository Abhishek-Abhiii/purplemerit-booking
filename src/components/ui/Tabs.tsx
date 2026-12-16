"use client";

import React from "react";
import { cn } from "@/lib/cn";

export interface TabItem<T extends string = string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

export interface TabsProps<T extends string = string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  className,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex items-center gap-[4px] rounded-[10px] bg-[#f1f0ec] p-[5px]",
        className
      )}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              "inline-flex items-center gap-[8px] rounded-[7px] px-[16px] py-[7px] text-[14px] leading-[20px] transition-all cursor-pointer",
              active
                ? "bg-white font-semibold text-[#353241] shadow-xs"
                : "bg-transparent font-medium text-[#5f5f69] hover:text-[#353241]"
            )}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] leading-none",
                  active
                    ? "bg-[#f1f0ec] text-[#353241]"
                    : "bg-[#e2e0e6] text-[#5f5f69]"
                )}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

