"use client";

import React, { useState } from "react";
import { ASSETS } from "@/lib/assets";
import { ApiError, authApi } from "@/services/api";
import { AuthResponse } from "@/types/auth";
import { Button, PasswordInput } from "@/components/ui";
import { EmailChip } from "./EmailChip";

export interface EmailLoginStepProps {
  email: string;
  onBack: () => void;
  onForgotPassword: () => void;
  onSuccess: (res: AuthResponse) => void;
}

export function EmailLoginStep({
  email,
  onBack,
  onForgotPassword,
  onSuccess,
}: EmailLoginStepProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await authApi.loginWithEmail(email, password);
      onSuccess(res);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Incorrect password. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex w-full flex-col gap-[24px] rounded-[24px] border border-[#e2e0e6] bg-white p-6 shadow-[0px_4px_12px_0px_rgba(0,0,0,0.08)] sm:p-[48px]"
    >
      <EmailChip value={email} onBack={onBack} onEdit={onBack} />

      <div className="flex flex-col gap-[4px]">
        <h1 className="text-[18px] font-medium leading-[28px] text-[#353241]">
          Enter your password
        </h1>
        <p className="text-[16px] leading-[24px] text-[#5f5f69]">
          Welcome back! Enter your password to continue.
        </p>
      </div>

      <div className="flex flex-col gap-[8px]">
        <PasswordInput
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (error) setError(null);
          }}
          placeholder="Enter your password"
          autoComplete="current-password"
          aria-label="Password"
          error={error ? undefined : undefined}
          className={error ? "text-[#17171c]" : undefined}
        />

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

        <div className="flex items-center justify-between pt-1">
          <span className="text-[12px] text-[#6c6c77]">
            Demo password:{" "}
            <button
              type="button"
              onClick={() => {
                setPassword("Password123!");
                setError(null);
              }}
              className="font-medium text-[#592eff] hover:underline cursor-pointer"
            >
              Password123!
            </button>
          </span>
          <button
            type="button"
            onClick={onForgotPassword}
            className="text-[16px] font-semibold leading-[24px] text-[#18171d] hover:underline cursor-pointer"
          >
            Forgot password?
          </button>
        </div>
      </div>

      <Button
        type="submit"
        size="lg"
        fullWidth
        disabled={!password}
        loading={submitting}
        variant="primary"
      >
        Log In
      </Button>
    </form>
  );
}

