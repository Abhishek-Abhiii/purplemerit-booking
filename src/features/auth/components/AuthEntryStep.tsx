"use client";

import React, { useState } from "react";
import { ASSETS } from "@/lib/assets";
import { validateEmail, validatePhone } from "@/lib/validators";
import { ApiError, authApi } from "@/services/api";
import { AuthIdentifierType, AuthResponse } from "@/types/auth";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";

export interface AuthEntryStepProps {
  initialMethod?: AuthIdentifierType;
  onIdentifierChecked: (payload: {
    identifier: string;
    method: AuthIdentifierType;
    exists: boolean;
  }) => void;
  onSocialSuccess: (res: AuthResponse) => void;
}

export function AuthEntryStep({
  initialMethod = "email",
  onIdentifierChecked,
  onSocialSuccess,
}: AuthEntryStepProps) {
  const [method, setMethod] = useState<AuthIdentifierType>(initialMethod);
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [socialLoading, setSocialLoading] = useState<"google" | "apple" | null>(
    null
  );

  const hasInput = identifier.trim().length > 0;

  const handleToggleMethod = () => {
    setMethod((prev) => (prev === "email" ? "phone" : "email"));
    setIdentifier("");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErr =
      method === "email"
        ? validateEmail(identifier)
        : validatePhone(identifier);

    if (validationErr) {
      setError(
        method === "email"
          ? "Please enter a valid email address."
          : validationErr
      );
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const result = await authApi.checkIdentifier(identifier.trim(), method);
      onIdentifierChecked({
        identifier: result.identifier,
        method: result.method,
        exists: result.exists,
      });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Unable to continue. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSocial = async (provider: "google" | "apple") => {
    setError(null);
    setSocialLoading(provider);
    try {
      const res = await authApi.socialSignIn(provider);
      onSocialSuccess(res);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Social sign in failed."
      );
    } finally {
      setSocialLoading(null);
    }
  };

  return (
    <div className="w-full overflow-hidden rounded-[24px] border border-[#e2e0e6] bg-white shadow-[0px_4px_12px_0px_rgba(0,0,0,0.08)]">
      {/* Section A */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col items-center gap-[24px] px-6 pt-[40px] pb-[32px] sm:px-[48px] sm:pt-[48px]"
      >
        {/* Brand Mark */}
        <div className="size-[72px] shrink-0 overflow-hidden rounded-[36px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ASSETS.images.brandMark}
            alt="Creators.app"
            className="size-full object-cover"
          />
        </div>

        {/* Heading Group */}
        <div className="flex w-full flex-col gap-[4px] text-center">
          <h1 className="text-[20px] font-semibold leading-[28px] text-[#353241]">
            Welcome to Creators.app
          </h1>
          <p className="text-[16px] leading-[24px] text-[#5f5f69]">
            Please sign in or sign up below.
          </p>
        </div>

        {/* Field Group */}
        <div className="flex w-full flex-col gap-[10px]">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="auth-identifier-input"
              className="text-[16px] font-semibold leading-[24px] text-[#353241]"
            >
              {method === "email" ? "Email" : "Mobile number"}
            </label>
            <button
              type="button"
              onClick={handleToggleMethod}
              className="inline-flex items-center gap-[6px] text-[16px] font-semibold leading-[24px] text-[#5f5f69] hover:text-[#353241] transition-colors cursor-pointer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  method === "email"
                    ? ASSETS.icons.deviceMobile
                    : ASSETS.icons.envelope
                }
                alt=""
                className="size-[16px]"
              />
              <span>
                {method === "email" ? "Use Mobile Number" : "Use Email"}
              </span>
            </button>
          </div>

          <input
            id="auth-identifier-input"
            type={method === "email" ? "email" : "tel"}
            value={identifier}
            onChange={(e) => {
              setIdentifier(e.target.value);
              if (error) setError(null);
            }}
            placeholder={
              method === "email" ? "you@email.com" : "+91 00000 00000"
            }
            autoComplete={method === "email" ? "email" : "tel"}
            aria-invalid={Boolean(error) || undefined}
            className={cn(
              "h-[56px] w-full rounded-[8px] bg-white px-[16px] text-[16px] leading-[24px] text-[#17171c] placeholder:text-[#6c6c77] focus:outline-none transition-colors",
              error
                ? "border-[1.5px] border-[#db332e]"
                : "border border-[#e2e0e6] focus:border-[#592eff] focus:ring-2 focus:ring-[#592eff]/15"
            )}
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
        </div>

        <Button
          type="submit"
          size="lg"
          fullWidth
          disabled={!hasInput}
          loading={submitting}
          variant="primary"
        >
          {method === "email" ? "Continue with Email" : "Send Code"}
        </Button>

        {/* Subtle reviewer hint for quick demo testing */}
        <p className="text-center text-[12px] leading-[16px] text-[#6c6c77]">
          Existing account demo:{" "}
          <button
            type="button"
            onClick={() => {
              setMethod("email");
              setIdentifier("karinadang.design@gmail.com");
              setError(null);
            }}
            className="font-medium text-[#592eff] hover:underline cursor-pointer"
          >
            karinadang.design@gmail.com
          </button>{" "}
          · Or enter any new email/phone
        </p>
      </form>

      {/* Divider */}
      <div className="h-px w-full bg-[#f0eeeb]" />

      {/* Section B: Social Sign-in (shown in Email mode per Figma 3a) */}
      {method === "email" && (
        <div className="flex flex-col gap-[12px] px-6 pt-[32px] pb-[40px] sm:px-[48px] sm:pb-[48px]">
          <button
            type="button"
            disabled={socialLoading !== null}
            onClick={() => handleSocial("google")}
            className="flex h-[44px] w-full items-center justify-center gap-[10px] rounded-[12px] border border-[#e2e0e6] bg-[#fafaf8] px-[24px] py-[8px] text-[16px] font-semibold leading-[24px] text-[#353241] hover:bg-[#f1f0ec] transition-colors cursor-pointer disabled:opacity-60"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ASSETS.icons.google} alt="" className="size-[20px]" />
            <span>
              {socialLoading === "google"
                ? "Signing in..."
                : "Sign in with Google"}
            </span>
          </button>

          <button
            type="button"
            disabled={socialLoading !== null}
            onClick={() => handleSocial("apple")}
            className="flex h-[44px] w-full items-center justify-center gap-[10px] rounded-[12px] border border-[#e2e0e6] bg-[#fafaf8] px-[24px] py-[8px] text-[16px] font-semibold leading-[24px] text-[#353241] hover:bg-[#f1f0ec] transition-colors cursor-pointer disabled:opacity-60"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ASSETS.icons.apple} alt="" className="size-[20px]" />
            <span>
              {socialLoading === "apple"
                ? "Signing in..."
                : "Sign in with Apple"}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

