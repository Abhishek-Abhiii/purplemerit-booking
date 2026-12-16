"use client";

import React, { useState } from "react";
import { bookingsApi } from "@/services/api";
import { CreatorUser } from "@/types/auth";
import { BookingsDashboardState } from "@/types/booking";
import { Button, Card, Toast } from "@/components/ui";
import { DashboardShell, DashboardNavSection } from "./DashboardShell";
import { BookingsOnboardingHero } from "./BookingsOnboardingHero";

export interface BookingsWorkspaceClientProps {
  initialUser: CreatorUser;
  initialBookings: BookingsDashboardState;
}

export function BookingsWorkspaceClient({
  initialUser,
  initialBookings,
}: BookingsWorkspaceClientProps) {
  const [bookings, setBookings] =
    useState<BookingsDashboardState>(initialBookings);
  const [activeNav, setActiveNav] = useState<DashboardNavSection>("bookings");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCompleteOnboarding = async () => {
    const res = await bookingsApi.completeSetup();
    setBookings(res.bookings);
  };

  const handleCopyLink = async () => {
    const handle = initialUser.username || "aanya";
    try {
      await navigator.clipboard.writeText(`https://creator.link/${handle}`);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
    showToast("Booking link copied to clipboard");
  };

  return (
    <DashboardShell
      user={initialUser}
      activeNav={activeNav}
      onSelectNav={setActiveNav}
    >
      {activeNav !== "bookings" ? (
        <Card padding="lg" className="text-center">
          <h2 className="text-[20px] font-semibold text-[#353241] capitalize">
            {activeNav}
          </h2>
          <p className="mt-2 text-[14px] text-[#5f5f69]">
            Placeholder view — switch back to Bookings to manage 1:1 calls and
            availability.
          </p>
          <div className="mt-5 flex justify-center">
            <Button onClick={() => setActiveNav("bookings")}>
              Back to Bookings
            </Button>
          </div>
        </Card>
      ) : bookings.isFirstTimeSetup ? (
        <BookingsOnboardingHero
          completedSteps={bookings.setupCompletedSteps}
          onStartSetup={handleCompleteOnboarding}
          onSkipToCalls={handleCompleteOnboarding}
          onCopyBookingLink={handleCopyLink}
        />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-[28px] font-semibold leading-[36px] text-[#353241]">
                Calls
              </h1>
              <p className="mt-1 text-[14px] text-[#5f5f69]">
                Manage 1:1 call requests from fans and brands.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                setBookings((prev) => ({ ...prev, isFirstTimeSetup: true }))
              }
            >
              View First-Time Intro (C0)
            </Button>
          </div>
          <Card padding="lg">
            <p className="text-[14px] text-[#5f5f69]">
              Calls Hub &amp; Availability views are wired next in Steps 10 &amp;
              11. Pending requests loaded: {bookings.requests.length}, Upcoming
              calls loaded: {bookings.upcoming.length}.
            </p>
          </Card>
        </div>
      )}

      <Toast
        open={toastMessage !== null}
        message={toastMessage || ""}
        onDismiss={() => setToastMessage(null)}
      />
    </DashboardShell>
  );
}
