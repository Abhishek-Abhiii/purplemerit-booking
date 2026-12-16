"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatInr } from "@/lib/validators";
import { bookingsApi } from "@/services/api";
import { CreatorUser } from "@/types/auth";
import {
  BookingRules,
  BookingsDashboardState,
  CallRequest,
  DateOverride,
  DayAvailability,
  UpcomingCall,
  UpcomingCallState,
} from "@/types/booking";
import { Button, Card, Modal, Toast } from "@/components/ui";
import { DashboardShell, DashboardNavSection } from "./DashboardShell";
import { BookingsOnboardingHero } from "./BookingsOnboardingHero";
import { CallsHubView } from "./CallsHubView";
import { CallNotificationWidget } from "./CallNotificationWidget";
import { AvailabilityManagerView } from "./AvailabilityManagerView";
import { UnsavedChangesModal } from "./UnsavedChangesModal";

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

  // Availability draft state for dirty tracking & C41 Unsaved Changes Modal
  const [draftTimezone, setDraftTimezone] = useState(initialBookings.timezone);
  const [draftHours, setDraftHours] = useState<DayAvailability[]>(
    initialBookings.weeklyHours
  );
  const [draftRules, setDraftRules] = useState<BookingRules>(
    initialBookings.rules
  );
  const [savingAvailability, setSavingAvailability] = useState(false);
  const [pendingLeaveAction, setPendingLeaveAction] = useState<
    (() => void) | null
  >(null);

  const [dismissedNotifCallId, setDismissedNotifCallId] = useState<
    string | null
  >(null);
  const [lobbyCall, setLobbyCall] = useState<UpcomingCall | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    undoRequestId?: string;
  } | null>(null);

  const isAvailabilityDirty = useMemo(() => {
    return (
      draftTimezone !== bookings.timezone ||
      JSON.stringify(draftHours) !== JSON.stringify(bookings.weeklyHours) ||
      JSON.stringify(draftRules) !== JSON.stringify(bookings.rules)
    );
  }, [draftTimezone, draftHours, draftRules, bookings]);

  const showToast = (message: string, undoRequestId?: string) => {
    setToast({ message, undoRequestId });
  };

  const resetDraftsFromBookings = (state: BookingsDashboardState) => {
    setDraftTimezone(state.timezone);
    setDraftHours(state.weeklyHours);
    setDraftRules(state.rules);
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

  const handleSaveAvailability = async () => {
    setSavingAvailability(true);
    try {
      const res = await bookingsApi.saveAvailability(
        draftTimezone,
        draftHours,
        draftRules
      );
      setBookings(res.bookings);
      resetDraftsFromBookings(res.bookings);
      showToast("Changes saved · Your booking page is updated");
    } finally {
      setSavingAvailability(false);
    }
  };

  const handleAddOverride = async (override: DateOverride) => {
    const res = await bookingsApi.addOverride(override);
    setBookings(res.bookings);
    showToast(`Added time off (${override.title})`);
  };

  const handleRemoveOverride = async (overrideId: string) => {
    const res = await bookingsApi.removeOverride(overrideId);
    setBookings(res.bookings);
    showToast("Time off override removed");
  };

  const handleSelectNav = (nav: DashboardNavSection) => {
    const proceed = () => {
      setActiveNav(nav);
      if (nav === "bookings") setSubView("calls");
    };

    if (
      activeNav === "bookings" &&
      subView === "availability" &&
      isAvailabilityDirty
    ) {
      setPendingLeaveAction(() => proceed);
      return;
    }

    proceed();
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
      onSelectNav={handleSelectNav}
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
            resetDraftsFromBookings(bookings);
            setSubView("availability");
          }}
          onSkipToCalls={handleCompleteOnboarding}
          onCopyBookingLink={handleCopyLink}
        />
      ) : subView === "availability" ? (
        <AvailabilityManagerView
          bookings={bookings}
          draftTimezone={draftTimezone}
          draftHours={draftHours}
          draftRules={draftRules}
          isDirty={isAvailabilityDirty}
          saving={savingAvailability}
          onChangeTimezone={setDraftTimezone}
          onChangeHours={setDraftHours}
          onChangeRules={setDraftRules}
          onBackToCalls={() => setSubView("calls")}
          onSave={handleSaveAvailability}
          onAddOverride={handleAddOverride}
          onRemoveOverride={handleRemoveOverride}
          onRequestUnsavedGuard={(action) => setPendingLeaveAction(() => action)}
        />
      ) : (
        <CallsHubView
          username={initialUser.username || "aanya"}
          bookings={bookings}
          onOpenAvailability={() => {
            resetDraftsFromBookings(bookings);
            setSubView("availability");
          }}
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

      {/* C41 Unsaved Changes Modal */}
      <UnsavedChangesModal
        open={pendingLeaveAction !== null}
        saving={savingAvailability}
        onStay={() => setPendingLeaveAction(null)}
        onDiscard={() => {
          const action = pendingLeaveAction;
          resetDraftsFromBookings(bookings);
          setPendingLeaveAction(null);
          action?.();
        }}
        onSaveAndLeave={async () => {
          const action = pendingLeaveAction;
          await handleSaveAvailability();
          setPendingLeaveAction(null);
          action?.();
        }}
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

      {/* C32 / C40b Confirmation Toast */}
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
