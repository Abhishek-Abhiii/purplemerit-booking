"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthShell } from "./AuthShell";
import { AuthEntryStep } from "./AuthEntryStep";
import { EmailLoginStep } from "./EmailLoginStep";
import { EmailSignupStep } from "./EmailSignupStep";
import { PasswordRecoveryStep } from "./PasswordRecoveryStep";
import { AuthIdentifierType, AuthResponse } from "@/types/auth";
import { Button, Card } from "@/components/ui";

type AuthStage =
  | { name: "entry" }
  | { name: "email_login"; email: string }
  | { name: "email_signup"; email: string }
  | { name: "recovery"; email: string }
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

      {stage.name === "email_login" && (
        <EmailLoginStep
          email={stage.email}
          onBack={() => setStage({ name: "entry" })}
          onForgotPassword={() =>
            setStage({ name: "recovery", email: stage.email })
          }
          onSuccess={handleAuthComplete}
        />
      )}

      {stage.name === "email_signup" && (
        <EmailSignupStep
          email={stage.email}
          onBack={() => setStage({ name: "entry" })}
          onSuccess={handleAuthComplete}
        />
      )}

      {stage.name === "recovery" && (
        <PasswordRecoveryStep
          initialEmail={stage.email}
          onBackToLogin={() =>
            setStage({ name: "email_login", email: stage.email })
          }
        />
      )}

      {stage.name === "otp" && (
        <Card padding="lg" shadow="md" className="rounded-[24px] text-center">
          <h2 className="text-[20px] font-semibold text-[#353241]">
            OTP Verification
          </h2>
          <p className="mt-2 text-[14px] text-[#5f5f69]">
            Ready for Step 7 (OTP Verification for {stage.phone}).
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
