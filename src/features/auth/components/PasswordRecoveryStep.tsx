"use client";

import React, { useState } from "react";
import { ASSETS } from "@/lib/assets";
import { validateEmail } from "@/lib/validators";
import { ApiError, authApi } from "@/services/api";
import { Button, Input } from "@/components/ui";

export interface PasswordRecoveryStepProps {
  initialEmail: string;
  onBackToLogin: () => void;
}

export function PasswordRecoveryStep({
  initialEmail,
  onBackToLogin,
}: PasswordRecoveryStepProps) {
  const [email, setEmail] = useState(initialEmail);
  const [sent, setSent] = useState(false);
  const [resentCount, setResentCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const sendReset = async () => {
    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await authApi.requestPasswordReset(email.trim());
      if (sent) {
        setResentCount((c) => c + 1);
      } else {
        setSent(true);
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to send reset link right now."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="flex w-full flex-col gap-[24px] rounded-[24px] border border-[#e2e0e6] bg-white p-6 shadow-[0px_4px_12px_0px_rgba(0,0,0,0.08)] sm:p-[48px]">
        <button
          type="button"
          onClick={() => setSent(false)}
          aria-label="Go back"
          className="inline-flex size-8 items-center justify-center rounded-[8px] hover:bg-[#f1f0ec] transition-colors cursor-pointer self-start -ml-1.5"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ASSETS.icons.arrowLeft} alt="" className="size-[16px]" />
        </button>

        <div className="inline-flex size-[48px] items-center justify-center rounded-full bg-[#e7defd]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ASSETS.icons.envelope} alt="" className="size-[22px]" />
        </div>

        <div className="flex flex-col gap-[6px]">
          <h1 className="text-[20px] font-semibold leading-[28px] text-[#353241]">
            Check your inbox
          </h1>
          <p className="text-[16px] leading-[24px] text-[#5f5f69]">
            We sent a password reset link to{" "}
            <span className="font-medium text-[#353241]">{email}</span>.
          </p>
        </div>

        {resentCount > 0 && (
          <p className="rounded-[8px] bg-[#c6ede5] px-3 py-2 text-[13px] text-[#146b53]">
            Reset link resent to {email}.
          </p>
        )}

        <Button
          type="button"
          size="lg"
          fullWidth
          variant="primary"
          onClick={onBackToLogin}
        >
          Back to Log In
        </Button>

        <div className="text-center text-[14px] text-[#5f5f69]">
          Didn&apos;t get it?{" "}
          <button
            type="button"
            disabled={submitting}
            onClick={sendReset}
            className="font-semibold text-[#18171d] hover:underline cursor-pointer disabled:opacity-50"
          >
            {submitting ? "Resending..." : "Resend link"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        sendReset();
      }}
      noValidate
      className="flex w-full flex-col gap-[24px] rounded-[24px] border border-[#e2e0e6] bg-white p-6 shadow-[0px_4px_12px_0px_rgba(0,0,0,0.08)] sm:p-[48px]"
    >
      <button
        type="button"
        onClick={onBackToLogin}
        aria-label="Go back to login"
        className="inline-flex size-8 items-center justify-center rounded-[8px] hover:bg-[#f1f0ec] transition-colors cursor-pointer self-start -ml-1.5"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ASSETS.icons.arrowLeft} alt="" className="size-[16px]" />
      </button>

      <div className="flex flex-col gap-[4px]">
        <h1 className="text-[20px] font-semibold leading-[28px] text-[#353241]">
          Reset your password
        </h1>
        <p className="text-[16px] leading-[24px] text-[#5f5f69]">
          Enter your email and we&apos;ll send you a link to get back into your
          account.
        </p>
      </div>

      <Input
        label="Email"
        type="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (error) setError(null);
        }}
        placeholder="you@email.com"
        error={error || undefined}
      />

      <Button
        type="submit"
        size="lg"
        fullWidth
        disabled={!email.trim()}
        loading={submitting}
        variant="primary"
      >
        Send Reset Link
      </Button>
    </form>
  );
}

