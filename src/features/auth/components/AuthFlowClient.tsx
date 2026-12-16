"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthShell } from "./AuthShell";
import { AuthEntryStep } from "./AuthEntryStep";
import { AuthIdentifierType, AuthResponse } from "@/types/auth";
import { Button, Card } from "@/components/ui";

type AuthStage =
  | { name: "entry" }
  | { name: "email_login"; email: string }
  | { name: "email_signup"; email: string }
  | { name: "otp"; phone: string; isExisting: boolean };

export function AuthFlowClient() {
  const router = useRouter();
  const [stage, setStage] = useState<AuthStage>({ name: "entry" });

  const handleAuthComplete = (res: AuthResponse) => {
    if (res.nextStep === "dashboard") {
      router.push("/bookings");
      return;
    }
    if (res.nextStep === "profile") {
      router.push("/onboarding/profile");
      return;
    }
    router.push("/onboarding/website");
  };

  const handleIdentifierChecked = ({
    identifier,
    method,
    exists,
  }: {
    identifier: string;
    method: AuthIdentifierType;
    exists: boolean;
  }) => {
    if (method === "phone") {
      setStage({ name: "otp", phone: identifier, isExisting: exists });
      return;
    }
    if (exists) {
      setStage({ name: "email_login", email: identifier });
    } else {
      setStage({ name: "email_signup", email: identifier });
    }
  };

  return (
    <AuthShell>
      {stage.name === "entry" && (
        <AuthEntryStep
          onIdentifierChecked={handleIdentifierChecked}
          onSocialSuccess={handleAuthComplete}
        />
      )}

      {stage.name !== "entry" && (
        <Card padding="lg" shadow="md" className="rounded-[24px] text-center">
          <h2 className="text-[20px] font-semibold text-[#353241]">
            {stage.name === "email_login" && "Existing Account Detected"}
            {stage.name === "email_signup" && "New Account Detected"}
            {stage.name === "otp" && "OTP Verification"}
          </h2>
          <p className="mt-2 text-[14px] text-[#5f5f69]">
            {stage.name === "email_login" &&
              `Ready for Step 6 (Password Login for ${stage.email}).`}
            {stage.name === "email_signup" &&
              `Ready for Step 6 (Create Password for ${stage.email}).`}
            {stage.name === "otp" &&
              `Ready for Step 7 (OTP Verification for ${stage.phone}).`}
          </p>
          <div className="mt-6 flex justify-center">
            <Button
              variant="secondary"
              onClick={() => setStage({ name: "entry" })}
            >
              Back to Sign In
            </Button>
          </div>
        </Card>
      )}
    </AuthShell>
  );
}

