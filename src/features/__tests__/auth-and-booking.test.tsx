import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AuthEntryStep } from "@/features/auth/components/AuthEntryStep";
import { DeclineRequestModal } from "@/features/bookings/components/DeclineRequestModal";
import { AddTimeOffModal } from "@/features/bookings/components/AddTimeOffModal";
import { CallRequest, UpcomingCall } from "@/types/booking";

const SAMPLE_REQUEST: CallRequest = {
  id: "req-priya",
  audience: "fans",
  requesterName: "Priya Sharma",
  requesterHandle: "@priya.wellness",
  requesterInitial: "P",
  requesterBadge: "First-time booking",
  memberSince: "Fan since Aug 2026",
  format: "Video",
  durationMin: 30,
  priceInr: 1500,
  dateLabel: "Thu, Oct 8",
  timeRangeLabel: "4:00 – 4:30 PM",
  fullWhenLabel: "Thu, Oct 8 · 4:00 – 4:30 PM IST",
  respondInLabel: "Respond in 22h",
  message: "Excited to chat!",
  status: "pending",
};

const SAMPLE_UPCOMING: UpcomingCall[] = [
  {
    id: "up-ananya",
    audience: "fans",
    dayOfWeek: "WED",
    dayNumber: "21",
    isoDate: "2026-10-21",
    participantName: "Ananya Rao",
    participantInitial: "A",
    format: "Voice",
    durationMin: 15,
    priceInr: 800,
    dateLabel: "Wed, Oct 21",
    timeRangeLabel: "6:00 – 6:15 PM",
    callState: "scheduled",
  },
  {
    id: "up-mamaearth",
    audience: "brands",
    dayOfWeek: "THU",
    dayNumber: "22",
    isoDate: "2026-10-22",
    participantName: "Mamaearth",
    participantInitial: "M",
    format: "Video",
    durationMin: 30,
    priceInr: 9000,
    dateLabel: "Thu, Oct 22",
    timeRangeLabel: "2:00 – 2:30 PM",
    callState: "scheduled",
  },
];

describe("AuthEntryStep", () => {
  it("toggles between email and mobile number and validates invalid email", () => {
    render(
      <AuthEntryStep
        onIdentifierChecked={vi.fn()}
        onSocialSuccess={vi.fn()}
      />
    );

    const input = screen.getByLabelText("Email");
    const submitBtn = screen.getByRole("button", { name: "Continue with Email" });
    expect(submitBtn).toBeDisabled();

    fireEvent.change(input, { target: { value: "invalid-email" } });
    expect(submitBtn).toBeEnabled();
    fireEvent.click(submitBtn);

    expect(
      screen.getByText("Please enter a valid email address.")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Use Mobile Number" }));
    expect(screen.getByLabelText("Mobile number")).toBeInTheDocument();
  });
});

describe("DeclineRequestModal", () => {
  it("updates character count and submits selected decline payload", () => {
    const onConfirm = vi.fn();
    render(
      <DeclineRequestModal
        request={SAMPLE_REQUEST}
        onClose={vi.fn()}
        onConfirmDecline={onConfirm}
      />
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Fully booked this week" })
    );
    const textarea = screen.getByPlaceholderText(/So sorry Priya/i);
    fireEvent.change(textarea, { target: { value: "Busy this week" } });
    expect(screen.getByText("14 / 300")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Decline request" }));
    expect(onConfirm).toHaveBeenCalledWith({
      request: SAMPLE_REQUEST,
      reason: "Fully booked this week",
      note: "Busy this week",
      sendBookingLink: true,
    });
  });
});

describe("AddTimeOffModal", () => {
  it("detects confirmed calls falling inside Oct 20–22 time-off range", () => {
    render(
      <AddTimeOffModal
        open
        existingOverrides={[]}
        upcomingCalls={SAMPLE_UPCOMING}
        onClose={vi.fn()}
        onAddOverride={vi.fn()}
      />
    );

    expect(
      screen.getByText("2 confirmed calls fall on these days")
    ).toBeInTheDocument();
    expect(screen.getByText("Ananya Rao")).toBeInTheDocument();
    expect(screen.getByText("Mamaearth")).toBeInTheDocument();
  });
});

