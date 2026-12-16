"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { formatInr } from "@/lib/validators";
import { bookingsApi } from "@/services/api";
import { CreatorUser } from "@/types/auth";
import {
  BookingsDashboardState,
  CallRequest,
  UpcomingCall,
  UpcomingCallState,
} from "@/types/booking";
import { Button, Card, Modal, Toast } from "@/components/ui";
import { DashboardShell, DashboardNavSection } from "./DashboardShell";
import { BookingsOnboardingHero } from "./BookingsOnboardingHero";
import { CallsHubView } from "./CallsHubView";
import { CallNotificationWidget } from "./CallNotificationWidget";

export interface BookingsWorkspaceClientProps {
  initialUser: CreatorUser;
  initialBookings: BookingsDashboardState;
}

export function BookingsWorkspaceClient({
  initialUser,
  initialBookings,
}: BookingsWorkspaceClientProps) {
  const router = useRouter();
  const [bookings, setBookings] =
    useState<BookingsDashboardState>(initialBookings);
  const [activeNav, setActiveNav] = useState<DashboardNavSection>("bookings");
  const [subView, setSubView] = useState<"calls" | "availability">("calls");
  const [dismissedNotifCallId, setDismissedNotifCallId] = useState<
    string | null
  >(null);
  const [lobbyCall, setLobbyCall] = useState<UpcomingCall | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    undoRequestId?: string;
  } | null>(null);

  const showToast = (message: string, undoRequestId?: string) => {
    setToast({ message, undoRequestId });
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

  const handleAcceptRequest = async (req: CallRequest) => {
    const res = await bookingsApi.acceptRequest(req.id);
    setBookings(res.bookings);
    showToast(`Confirmed call with ${req.requesterName}`);
  };

  const handleDeclineRequest = async (req: CallRequest) => {
    const res = await bookingsApi.declineRequest(req.id);
    setBookings(res.bookings);
    const firstName = req.requesterName.split(" ")[0] || req.requesterName;
    showToast(
      `Request declined · ${firstName} is refunded ${formatInr(req.priceInr)}`,
      req.id
    );
  };

  const handleUndoDecline = async (requestId: string) => {
    const res = await bookingsApi.undoDecline(requestId);
    setBookings(res.bookings);
    setToast({ message: "Request restored to Needs your response" });
  };

  const handleCancelUpcoming = async (call: UpcomingCall) => {
    const res = await bookingsApi.cancelUpcoming(call.id);
    setBookings(res.bookings);
    showToast(`Cancelled call with ${call.participantName}`);
  };

  const handleUpdateCallState = async (
    callId: string,
    callState: UpcomingCallState
  ) => {
    const res = await bookingsApi.updateCallState(callId, callState);
    setBookings(res.bookings);
    setDismissedNotifCallId(null);
  };

  const activeAlertCall =
    bookings.upcoming.find(
      (c) =>
        (c.callState === "join_window" || c.callState === "live") &&
        c.id !== dismissedNotifCallId
    ) || null;

  return (
    <DashboardShell
      user={initialUser}
      activeNav={activeNav}
      onSelectNav={(nav) => {
        setActiveNav(nav);
        if (nav === "bookings") setSubView("calls");
      }}
      onOpenBookingPreview={() => router.push("/onboarding/website")}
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
          onStartSetup={async () => {
            await handleCompleteOnboarding();
            setSubView("availability");
          }}
          onSkipToCalls={handleCompleteOnboarding}
          onCopyBookingLink={handleCopyLink}
        />
      ) : subView === "availability" ? (
        <Card padding="lg" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[20px] font-semibold text-[#353241]">
                Manage availability
              </h2>
              <p className="text-[14px] text-[#5f5f69]">
                Full weekly hours, Copy hours, and Time off modal coming next in
                Step 11.
              </p>
            </div>
            <Button variant="secondary" onClick={() => setSubView("calls")}>
              Back to Calls
            </Button>
          </div>
        </Card>
      ) : (
        <CallsHubView
          username={initialUser.username || "aanya"}
          bookings={bookings}
          onOpenAvailability={() => setSubView("availability")}
          onShowIntro={() =>
            setBookings((prev) => ({ ...prev, isFirstTimeSetup: true }))
          }
          onAcceptRequest={handleAcceptRequest}
          onDeclineRequest={handleDeclineRequest}
          onCancelUpcoming={handleCancelUpcoming}
          onUpdateCallState={handleUpdateCallState}
          onJoinCall={(call) => setLobbyCall(call)}
          onCopyBookingLink={handleCopyLink}
          onOpenBookingPreview={() => router.push("/onboarding/website")}
        />
      )}

      {/* Global Call Notifications (C51 / C51b) */}
      <CallNotificationWidget
        call={activeAlertCall}
        onDismiss={() =>
          activeAlertCall && setDismissedNotifCallId(activeAlertCall.id)
        }
        onRemindLater={() => {
          if (activeAlertCall) {
            setDismissedNotifCallId(activeAlertCall.id);
            showToast("We’ll remind you 5 minutes before the call");
          }
        }}
        onJoinCall={(call) => setLobbyCall(call)}
      />

      {/* Interactive Call Lobby Modal */}
      <Modal
        open={lobbyCall !== null}
        onClose={() => setLobbyCall(null)}
        title={
          lobbyCall?.callState === "live"
            ? `Live Call · ${lobbyCall.participantName}`
            : `Call Lobby · ${lobbyCall?.participantName || ""}`
        }
        subtitle={
          lobbyCall
            ? `${lobbyCall.dateLabel} · ${lobbyCall.timeRangeLabel} · ${lobbyCall.format}`
            : undefined
        }
      >
        {lobbyCall && (
          <div className="flex flex-col gap-4">
            <div className="flex h-[180px] flex-col items-center justify-center rounded-[12px] bg-[#18171d] text-white">
              <p className="text-[15px] font-semibold">
                {lobbyCall.callState === "live"
                  ? "Connected to session"
                  : "Camera & microphone ready"}
              </p>
              <p className="mt-1 text-[13px] text-white/70">
                {lobbyCall.participantName} ({lobbyCall.durationMin} min{" "}
                {lobbyCall.format})
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setLobbyCall(null)}>
                Leave lobby
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* C32 Confirmation Toast with Undo */}
      <Toast
        open={toast !== null}
        message={toast?.message || ""}
        actionLabel={toast?.undoRequestId ? "Undo" : undefined}
        onAction={
          toast?.undoRequestId
            ? () => handleUndoDecline(toast.undoRequestId!)
            : undefined
        }
        onDismiss={() => setToast(null)}
      />
    </DashboardShell>
  );
}
