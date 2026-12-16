"use client";

import React, { useEffect, useRef, useState } from "react";
import { ASSETS } from "@/lib/assets";
import { ApiError, authApi } from "@/services/api";
import { AuthResponse } from "@/types/auth";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { EmailChip } from "./EmailChip";

export interface OtpVerificationStepProps {
  phone: string;
  onBack: () => void;
  onSuccess: (res: AuthResponse) => void;
}

const OTP_LENGTH = 6;

export function OtpVerificationStep({
  phone,
  onBack,
  onSuccess,
}: OtpVerificationStepProps) {
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(30);
  const [resentNotice, setResentNotice] = useState(false);
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const code = digits.join("");
  const isComplete = digits.every((d) => d.length === 1);

  const handleDigitChange = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      if (error) setError(null);
      return;
    }

    // Handle multi-digit paste or typing
    const chars = cleaned.slice(0, OTP_LENGTH - index).split("");
    const next = [...digits];
    chars.forEach((ch, offset) => {
      next[index + offset] = ch;
    });
    setDigits(next);
    if (error) setError(null);

    const nextFocus = Math.min(index + chars.length, OTP_LENGTH - 1);
    inputsRef.current[nextFocus]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((ch, idx) => {
      next[idx] = ch;
    });
    setDigits(next);
    if (error) setError(null);
    const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
    inputsRef.current[focusIdx]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isComplete) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await authApi.verifyOtp(phone, code);
      onSuccess(res);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Incorrect code. Please check and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = () => {
    setCooldown(30);
    setResentNotice(true);
    setError(null);
    window.setTimeout(() => setResentNotice(false), 3000);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex w-full flex-col gap-[24px] rounded-[24px] border border-[#e2e0e6] bg-white p-6 shadow-[0px_4px_12px_0px_rgba(0,0,0,0.08)] sm:p-[48px]"
    >
      <EmailChip value={phone} onBack={onBack} onEdit={onBack} />

      <div className="flex flex-col gap-[4px]">
        <h1 className="text-[18px] font-medium leading-[28px] text-[#353241]">
          Enter verification code
        </h1>
        <p className="text-[16px] leading-[24px] text-[#5f5f69]">
          We sent a 6-digit code to your mobile number.
        </p>
      </div>

      <div className="flex flex-col gap-[10px]">
        <div
          className="grid grid-cols-6 gap-2 sm:gap-3"
          role="group"
          aria-label="6-digit verification code"
        >
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputsRef.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleDigitChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              aria-label={`Digit ${index + 1}`}
              aria-invalid={Boolean(error) || undefined}
              className={cn(
                "h-[56px] w-full rounded-[8px] bg-white text-center text-[20px] font-semibold text-[#18171d] focus:outline-none transition-colors",
                error
                  ? "border-[1.5px] border-[#db332e] bg-[#fffafa]"
                  : "border border-[#e2e0e6] focus:border-[#592eff] focus:ring-2 focus:ring-[#592eff]/15"
              )}
            />
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-[6px] text-[12px] leading-[16px] text-[#db332e]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ASSETS.icons.errorWarning}
              alt=""
              className="size-[14px] shrink-0"
            />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-between pt-1 text-[13px] text-[#5f5f69]">
          <span>
            Demo code:{" "}
            <button
              type="button"
              onClick={() => {
                setDigits(["1", "2", "3", "4", "5", "6"]);
                setError(null);
              }}
              className="font-semibold text-[#592eff] hover:underline cursor-pointer"
            >
              123456
            </button>
          </span>
          {cooldown > 0 ? (
            <span className="text-[#6c6c77]">Resend in {cooldown}s</span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              className="font-semibold text-[#18171d] hover:underline cursor-pointer"
            >
              Resend code
            </button>
          )}
        </div>

        {resentNotice && (
          <p className="text-[12px] text-[#146b53]">
            A new verification code was sent to {phone}.
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        fullWidth
        disabled={!isComplete}
        loading={submitting}
        variant="primary"
      >
        Verify &amp; Continue
      </Button>
    </form>
  );
}

