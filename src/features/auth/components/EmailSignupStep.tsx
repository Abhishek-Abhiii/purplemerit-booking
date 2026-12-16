"use client";

import React, { useState } from "react";
import { ASSETS } from "@/lib/assets";
import { validatePasswordStrength } from "@/lib/validators";
import { ApiError, authApi } from "@/services/api";
import { AuthResponse } from "@/types/auth";
import { Button, PasswordInput } from "@/components/ui";
import { EmailChip } from "./EmailChip";

export interface EmailSignupStepProps {
  email: string;
  onBack: () => void;
  onSuccess: (res: AuthResponse) => void;
}

export function EmailSignupStep({
  email,
  onBack,
  onSuccess,
}: EmailSignupStepProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const strengthError = validatePasswordStrength(password);
    if (strengthError) {
      setError(strengthError);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await authApi.signupWithEmail(email, password);
      onSuccess(res);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Could not create account. Please try again.");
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
          Create a password
        </h1>
        <p className="text-[16px] leading-[24px] text-[#5f5f69]">
          You&apos;re creating a new Creators.app account.
        </p>
      </div>

      <div className="flex flex-col gap-[10px]">
        <PasswordInput
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (error) setError(null);
          }}
          placeholder="Create a password"
          autoComplete="new-password"
          aria-label="Create a password"
        />

        {error ? (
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
        ) : (
          <p className="text-[12px] leading-[16px] text-[#6c6c77]">
            Use 8+ characters with a mix of letters, numbers &amp; symbols.
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        fullWidth
        disabled={!password}
        loading={submitting}
        variant="primary"
      >
        Create Account
      </Button>
    </form>
  );
}

