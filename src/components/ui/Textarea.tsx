"use client";

import React, { useId } from "react";
import { cn } from "@/lib/cn";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  labelRight?: React.ReactNode;
  hint?: string;
  error?: string;
  maxLength?: number;
  showCount?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
      label,
      labelRight,
      hint,
      error,
      maxLength,
      showCount = false,
      value,
      className,
      id,
      ...props
    },
    ref
  ) {
    const generatedId = useId();
    const textareaId = id || generatedId;
    const currentLength = typeof value === "string" ? value.length : 0;

    return (
      <div className="flex flex-col gap-[6px] w-full">
        {(label || labelRight) && (
          <div className="flex items-center gap-1.5">
            {label && (
              <label
                htmlFor={textareaId}
                className="text-[13px] font-semibold leading-[18px] text-[#353241]"
              >
                {label}
              </label>
            )}
            {labelRight}
          </div>
        )}
        {hint && (
          <p className="text-[13px] leading-[18px] text-[#6c6c77]">{hint}</p>
        )}
        <div
          className={cn(
            "relative flex flex-col rounded-[8px] border bg-white px-[14px] py-[12px] transition-colors",
            error
              ? "border-[#e5484d] bg-[#fffafa]"
              : "border-[#e2e0e6] focus-within:border-[#592eff] focus-within:ring-2 focus-within:ring-[#592eff]/15"
          )}
        >
          <textarea
            ref={ref}
            id={textareaId}
            value={value}
            maxLength={maxLength}
            aria-invalid={Boolean(error) || undefined}
            className={cn(
              "w-full resize-none bg-transparent text-[14px] leading-[20px] text-[#353241] placeholder:text-[#6c6c77] focus:outline-none",
              className
            )}
            {...props}
          />
          {showCount && typeof maxLength === "number" && (
            <div className="mt-1 flex justify-end">
              <span className="text-[12px] leading-[14px] text-[#6c6c77]">
                {currentLength} / {maxLength}
              </span>
            </div>
          )}
        </div>
        {error && (
          <p role="alert" className="text-[12px] leading-[16px] text-[#9c2226]">
            {error}
          </p>
        )}
      </div>
    );
  }
);

