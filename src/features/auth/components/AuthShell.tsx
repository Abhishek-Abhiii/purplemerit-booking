import React from "react";
import { LandingPageView } from "./LandingPageView";
import { cn } from "@/lib/cn";

export interface AuthShellProps {
  children: React.ReactNode;
  maxWidthClassName?: string;
  blurClassName?: string;
}

export function AuthShell({
  children,
  maxWidthClassName = "max-w-[560px]",
  blurClassName = "backdrop-blur-[2px] bg-[#ffffffcc]",
}: AuthShellProps) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-white">
      {/* Blurred Lo-Fi Landing Page backdrop matching Figma 3a/3b/3c/3e/3f */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden select-none"
      >
        <LandingPageView isBackdrop />
      </div>

      {/* Frosted scrim */}
      <div
        aria-hidden="true"
        className={cn("fixed inset-0", blurClassName)}
      />

      {/* Centered Card Container */}
      <div className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center px-4 py-10">
        <div className={cn("w-full", maxWidthClassName)}>{children}</div>
      </div>
    </div>
  );
}

