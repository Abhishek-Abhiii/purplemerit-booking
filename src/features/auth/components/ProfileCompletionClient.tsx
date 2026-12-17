"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ASSETS } from "@/lib/assets";
import { validateUsername } from "@/lib/validators";
import { ApiError, authApi } from "@/services/api";
import { Avatar, Button, Input } from "@/components/ui";
import { AuthShell } from "./AuthShell";
import { AvatarCropModal } from "./AvatarCropModal";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface ProfileCompletionClientProps {
  initialFirstName?: string;
  initialLastName?: string;
  initialUsername?: string;
  initialAvatarUrl?: string;
}

export function ProfileCompletionClient({
  initialFirstName = "",
  initialLastName = "",
  initialUsername = "",
  initialAvatarUrl,
}: ProfileCompletionClientProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [firstName, setFirstName] = useState(initialFirstName);
  const [lastName, setLastName] = useState(initialLastName);
  const [username, setUsername] = useState(initialUsername);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(
    initialAvatarUrl
  );

  const [pendingCropSrc, setPendingCropSrc] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const normalizedUsername = username.trim().toLowerCase();
  const canSubmit =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    normalizedUsername.length > 0;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setUploadError("Invalid file type. Please upload a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setUploadError("Image is too large. Maximum file size is 5 MB.");
      return;
    }

    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPendingCropSrc(reader.result);
      }
    };
    reader.onerror = () => {
      setUploadError("Failed to read image file. Please try again.");
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const userErr = validateUsername(normalizedUsername);
    if (userErr) {
      setUsernameError(userErr);
      return;
    }

    setUsernameError(null);
    setSubmitting(true);
    try {
      const res = await authApi.completeProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: normalizedUsername,
        avatarUrl,
      });
      if (avatarUrl && avatarUrl.startsWith("data:")) {
        try {
          window.sessionStorage.setItem(
            `creators_avatar_${res.user.id}`,
            avatarUrl
          );
        } catch {
          // Ignore storage quota errors
        }
      }
      const target =
        res.nextStep === "dashboard" ? "/bookings" : "/onboarding/website";
      router.push(target);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setUsernameError(err.message);
      } else if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError("Unable to save profile. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      maxWidthClassName="max-w-[440px]"
      blurClassName="backdrop-blur-[9.3px] bg-[#ffffff80]"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full flex-col items-center gap-[22px] rounded-[16px] border border-[#e2e0e6] bg-white px-6 py-8 shadow-[0px_4px_16px_0px_rgba(0,0,0,0.06)] sm:px-[40px] sm:py-[48px]"
      >
        <div className="text-center">
          <h1 className="font-inter text-[28px] font-bold leading-tight text-[#353241]">
            Complete your profile
          </h1>
          <p className="mt-1.5 font-inter text-[14px] text-[#5f5f69]">
            This is how fans will see you.
          </p>
        </div>

        {/* Avatar Upload matching Figma 1:1588 */}
        <div className="flex flex-col items-center gap-2">
          <div className="relative size-[90px]">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Upload profile photo"
              className="group relative size-[90px] rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#592eff] cursor-pointer"
            >
              <Avatar
                src={avatarUrl}
                name={firstName ? `${firstName} ${lastName}` : undefined}
                size="xl"
                tone="neutral"
              />
              <span
                aria-hidden="true"
                className="absolute right-0 bottom-0 flex size-[22px] items-center justify-center rounded-full bg-[#353241] text-[14px] font-bold text-white shadow-xs group-hover:bg-[#18171d]"
              >
                +
              </span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          <button
            type="button"
            onClick={() => setPendingCropSrc(ASSETS.images.avatar1)}
            className="text-[12px] font-medium text-[#592eff] hover:underline cursor-pointer"
          >
            {avatarUrl ? "Change sample photo" : "Or use sample photo"}
          </button>

          {uploadError && (
            <div
              role="alert"
              className="flex items-center gap-[6px] rounded-[8px] border border-[#e5484d] bg-[#fffafa] px-3 py-1.5 text-[12px] text-[#db332e]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ASSETS.icons.errorWarning}
                alt=""
                className="size-[14px] shrink-0"
              />
              <span>{uploadError}</span>
            </div>
          )}
        </div>

        {/* First & Last Name */}
        <div className="grid w-full grid-cols-1 gap-[12px] sm:grid-cols-2">
          <Input
            label="First Name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="First name"
            autoComplete="given-name"
          />
          <Input
            label="Last Name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Last name"
            autoComplete="family-name"
          />
        </div>

        {/* Username */}
        <div className="flex w-full flex-col gap-1.5">
          <Input
            label="Username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (usernameError) setUsernameError(null);
            }}
            placeholder="Choose a username"
            error={usernameError || undefined}
          />
          <p className="text-center text-[12px] text-[#6c6c77]">
            creators.app/{normalizedUsername || "username"}
          </p>
        </div>

        {formError && (
          <p role="alert" className="text-center text-[12px] text-[#db332e]">
            {formError}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          fullWidth
          disabled={!canSubmit}
          loading={submitting}
          variant={avatarUrl && canSubmit ? "accent" : "primary"}
        >
          Continue
        </Button>
      </form>

      <AvatarCropModal
        open={pendingCropSrc !== null}
        previewSrc={pendingCropSrc}
        onClose={() => setPendingCropSrc(null)}
        onConfirm={(cropped) => {
          setAvatarUrl(cropped);
          setPendingCropSrc(null);
          setUploadError(null);
        }}
      />
    </AuthShell>
  );
}

