"use client";

import React, { useId, useState } from "react";
import { ASSETS } from "@/lib/assets";
import { cn } from "@/lib/cn";

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "prefix"> {
  label?: string;
  labelRight?: React.ReactNode;
  hint?: string;
  error?: string;
  inputSize?: "md" | "lg";
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  containerClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input(
    {
      label,
      labelRight,
      hint,
      error,
      inputSize = "lg",
      prefix,
      suffix,
      className,
      containerClassName,
      id,
      disabled,
      ...props
    },
    ref
  ) {
    const generatedId = useId();
    const inputId = id || generatedId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;

    return (
      <div className={cn("flex flex-col gap-[6px] w-full", containerClassName)}>
        {(label || labelRight) && (
          <div className="flex items-center justify-between gap-2">
            {label && (
              <label
                htmlFor={inputId}
                className="text-[14px] font-semibold leading-[20px] text-[#353241]"
              >
                {label}
              </label>
            )}
            {labelRight}
          </div>
        )}
        <div
          className={cn(
            "flex items-center gap-2.5 rounded-[8px] border bg-white px-[16px] transition-colors",
            inputSize === "lg" ? "h-[56px]" : "h-[40px]",
            error
              ? "border-[#e5484d] bg-[#fffafa] focus-within:ring-2 focus-within:ring-[#e5484d]/20"
              : "border-[#e2e0e6] focus-within:border-[#592eff] focus-within:ring-2 focus-within:ring-[#592eff]/15",
            disabled && "bg-[#f5f6f9] opacity-70 cursor-not-allowed"
          )}
        >
          {prefix && (
            <span className="shrink-0 text-[#6c6c77] text-[15px]">
              {prefix}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={
              error ? errorId : hint ? hintId : undefined
            }
            className={cn(
              "w-full min-w-0 bg-transparent text-[#353241] placeholder:text-[#6c6c77] focus:outline-none",
              inputSize === "lg"
                ? "text-[16px] leading-[24px]"
                : "text-[14px] leading-[20px]",
              className
            )}
            {...props}
          />
          {suffix && <span className="shrink-0">{suffix}</span>}
        </div>
        {error && (
          <p id={errorId} role="alert" className="text-[12px] leading-[16px] text-[#9c2226]">
            {error}
          </p>
        )}
        {!error && hint && (
          <p id={hintId} className="text-[12px] leading-[16px] text-[#6c6c77]">
            {hint}
          </p>
        )}
      </div>
    );
  }
);

export type PasswordInputProps = Omit<InputProps, "type" | "suffix">;

export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  PasswordInputProps
>(function PasswordInput(props, ref) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      ref={ref}
      type={visible ? "text" : "password"}
      suffix={
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="inline-flex items-center justify-center rounded p-1 text-[#5f5f69] hover:text-[#353241] cursor-pointer"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ASSETS.icons.eye}
            alt=""
            className={cn("size-[20px] transition-opacity", visible ? "opacity-100" : "opacity-60")}
          />
        </button>
      }
      {...props}
    />
  );
});

