"use client";

import React, { useState } from "react";
import { AuthIdentifierType, AuthResponse } from "@/types/auth";
import { useRouter } from "next/navigation";
import { AuthShell } from "./AuthShell";
import { AuthEntryStep } from "./AuthEntryStep";
import { EmailLoginStep } from "./EmailLoginStep";
import { EmailSignupStep } from "./EmailSignupStep";
import { PasswordRecoveryStep } from "./PasswordRecoveryStep";
import { OtpVerificationStep } from "./OtpVerificationStep";

type AuthStage =
  | { name: "entry" }
  | { name: "email_login"; email: string }
  | { name: "email_signup"; email: string }
  | { name: "recovery"; email: string }
  | { name: "otp"; phone: string };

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
      setStage({ name: "otp", phone: identifier });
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
        <OtpVerificationStep
          phone={stage.phone}
          onBack={() => setStage({ name: "entry" })}
          onSuccess={handleAuthComplete}
        />
      )}
    </AuthShell>
  );
}
