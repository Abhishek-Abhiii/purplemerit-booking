"use client";

import React, { useMemo, useState } from "react";
import { ASSETS } from "@/lib/assets";
import { formatInr } from "@/lib/validators";
import {
  AudienceType,
  BookingsDashboardState,
  CallRequest,
  UpcomingCall,
  UpcomingCallState,
} from "@/types/booking";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Modal,
  Popover,
  Tabs,
} from "@/components/ui";
import { RequestDetailsDrawer } from "./RequestDetailsDrawer";
import { DeclineRequestModal } from "./DeclineRequestModal";

export interface CallsHubViewProps {
  username: string;
  bookings: BookingsDashboardState;
  onOpenAvailability: () => void;
  onShowIntro: () => void;
  onAcceptRequest: (request: CallRequest) => Promise<void>;
  onDeclineRequest: (request: CallRequest) => Promise<void>;
  onCancelUpcoming: (call: UpcomingCall) => Promise<void>;
  onUpdateCallState: (
    callId: string,
    callState: UpcomingCallState
  ) => Promise<void>;
  onJoinCall: (call: UpcomingCall) => void;
  onCopyBookingLink: () => void;
  onOpenBookingPreview: () => void;
}

const TOP_KPI_CARDS = [
  { label: "Total live streams", value: "1,000", delta: "+12 from last week" },
  { label: "Total video calls", value: "1,000", delta: "+12 from last week" },
  { label: "Total audio calls", value: "1,000", delta: "+12 from last week" },
  { label: "Total bookings", value: "1,000", delta: "+12 from last week" },
];

export function CallsHubView({
  username,
  bookings,
  onOpenAvailability,
  onShowIntro,
  onAcceptRequest,
  onDeclineRequest,
  onCancelUpcoming,
  onUpdateCallState,
  onJoinCall,
  onCopyBookingLink,
  onOpenBookingPreview,
}: CallsHubViewProps) {
  const [audience, setAudience] = useState<AudienceType>("fans");
  const [showPastCalls, setShowPastCalls] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<CallRequest | null>(
    null
  );
  const [declineTarget, setDeclineTarget] = useState<CallRequest | null>(null);
  const [openMenuCallId, setOpenMenuCallId] = useState<string | null>(null);
  const [selectedUpcomingDetail, setSelectedUpcomingDetail] =
    useState<UpcomingCall | null>(null);
  const [brandScheduleModalOpen, setBrandScheduleModalOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const pendingRequests = useMemo(
    () =>
      bookings.requests.filter(
        (r) => r.status === "pending" && r.audience === audience
      ),
    [bookings.requests, audience]
  );

  const activeUpcoming = useMemo(
    () =>
      bookings.upcoming.filter(
        (c) => c.callState !== "cancelled" && c.audience === audience
      ),
    [bookings.upcoming, audience]
  );

  const filteredPastCalls = useMemo(
    () => bookings.pastCalls.filter((c) => c.audience === audience),
    [bookings.pastCalls, audience]
  );

  const allPendingFans = bookings.requests.filter(
    (r) => r.status === "pending" && r.audience === "fans"
  ).length;
  const allPendingBrands = bookings.requests.filter(
    (r) => r.status === "pending" && r.audience === "brands"
  ).length;
  const totalPendingCount = allPendingFans + allPendingBrands;
  const totalUpcomingCount = bookings.upcoming.filter(
    (c) => c.callState !== "cancelled"
  ).length;

  const nextCall =
    bookings.upcoming.find((c) => c.callState !== "cancelled") || null;

  const handleAccept = async (req: CallRequest) => {
    setBusyId(req.id);
    try {
      await onAcceptRequest(req);
      setSelectedRequest(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeclineConfirm = async (payload: { request: CallRequest }) => {
    setBusyId(payload.request.id);
    try {
      await onDeclineRequest(payload.request);
      setDeclineTarget(null);
      setSelectedRequest(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Header matching Figma 3:3929 / 3:4710 */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-[34px] text-[#353241]">
            Calls
          </h1>
          <p className="mt-1 text-[14px] text-[#5f5f69]">
            Manage 1:1 call requests from fans and brands.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="ghost" size="sm" onClick={onShowIntro}>
            Intro (C0)
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={onOpenAvailability}
            leftIcon={
              // eslint-disable-next-line @next/next/no-img-element
              <img src={ASSETS.icons.calendar} alt="" className="size-4" />
            }
          >
            Manage availability
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => setBrandScheduleModalOpen(true)}
            leftIcon={
              // eslint-disable-next-line @next/next/no-img-element
              <img src={ASSETS.icons.handshake} alt="" className="size-4" />
            }
          >
            Schedule a brand call
          </Button>
        </div>
      </div>

      {/* Top 4 KPI Summary Cards (3:9656) */}
      <div className="grid grid-cols-1 gap-4 border-b border-[#f0eeeb] pb-6 sm:grid-cols-2 xl:grid-cols-4">
        {TOP_KPI_CARDS.map((card) => (
          <Card key={card.label} padding="sm" className="rounded-[12px]">
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-[6px] bg-[#f5f6f9]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ASSETS.icons.broadcast} alt="" className="size-4" />
              </div>
              <div>
                <p className="text-[13px] font-medium text-[#5f5f69]">
                  {card.label}
                </p>
                <p className="mt-1 text-[22px] font-semibold text-[#353241]">
                  {card.value}
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-[12px] text-[#339933]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ASSETS.icons.trendUp} alt="" className="size-4" />
              <span>{card.delta}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Main 2-Column Body */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Left Column */}
        <div className="flex flex-col gap-6">
          {/* Audience Toggle + Past Calls Link */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Tabs
              value={audience}
              onChange={(val) => {
                setAudience(val);
                setShowPastCalls(false);
              }}
              items={[
                { value: "brands", label: "Brands", badge: allPendingBrands },
                { value: "fans", label: "Fans", badge: allPendingFans },
              ]}
            />

            <button
              type="button"
              onClick={() => setShowPastCalls((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[13px] font-medium text-[#5f5f69] hover:text-[#353241] cursor-pointer"
            >
              <span>{showPastCalls ? "Back to active calls" : "Past calls"}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ASSETS.icons.caretRight} alt="" className="size-3" />
            </button>
          </div>

          {showPastCalls ? (
            <section aria-label="Past calls" className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <h2 className="text-[12px] font-semibold tracking-wider text-[#5f5f69] uppercase">
                  PAST CALLS
                </h2>
                <span className="rounded-full bg-[#f1f0ec] px-2 py-0.5 text-[11px] font-semibold text-[#353241]">
                  {filteredPastCalls.length}
                </span>
              </div>

              <div className="overflow-hidden rounded-[16px] border border-[#e2e0e6] bg-white divide-y divide-[#f0eeeb]">
                {filteredPastCalls.map((call) => (
                  <div
                    key={call.id}
                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-[54px] w-[56px] shrink-0 flex-col items-center justify-center rounded-[10px] bg-[#f5f6f9]">
                        <span className="text-[10px] font-semibold text-[#6c6c77]">
                          {call.dayOfWeek}
                        </span>
                        <span className="text-[18px] font-semibold text-[#353241]">
                          {call.dayNumber}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Avatar
                          name={call.participantName}
                          size="xs"
                          tone="neutral"
                        />
                        <div>
                          <p className="text-[14px] font-semibold text-[#353241]">
                            {call.participantName}
                          </p>
                          <p className="mt-0.5 text-[13px] text-[#5f5f69]">
                            {call.timeRangeLabel} · {call.format} ·{" "}
                            {call.durationMin} min · {formatInr(call.priceInr)}
                          </p>
                        </div>
                      </div>
                    </div>
                    <Badge variant="success">Completed</Badge>
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <>
              {/* NEEDS YOUR RESPONSE */}
              <section
                aria-label="Needs your response"
                className="flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[12px] font-semibold tracking-wider text-[#5f5f69] uppercase">
                      NEEDS YOUR RESPONSE
                    </h2>
                    <span className="inline-flex h-[18px] min-w-[22px] items-center justify-center rounded-full bg-[#18171d] px-1.5 text-[11px] font-semibold text-white">
                      {pendingRequests.length}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#6c6c77]">
                    Requests expire if not answered in 48h
                  </p>
                </div>

                {pendingRequests.length === 0 ? (
                  <Card padding="md" className="text-center">
                    <p className="text-[14px] font-medium text-[#353241]">
                      You&apos;re all caught up on {audience} requests
                    </p>
                    <p className="mt-1 text-[13px] text-[#6c6c77]">
                      New booking requests will appear here as soon as they
                      arrive.
                    </p>
                  </Card>
                ) : (
                  <div className="flex flex-col gap-3">
                    {pendingRequests.map((req) => (
                      <Card key={req.id} padding="md">
                        {/* Top Row */}
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <Avatar
                              name={req.requesterName}
                              size="xs"
                              tone="violet"
                              className="mt-0.5"
                            />
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[15px] font-semibold text-[#353241]">
                                  {req.requesterName}
                                </span>
                                <Badge
                                  variant="neutral"
                                  icon={
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={
                                        req.format === "Video"
                                          ? ASSETS.icons.videoCamera
                                          : ASSETS.icons.phone
                                      }
                                      alt=""
                                      className="size-3"
                                    />
                                  }
                                >
                                  {req.format} · {req.durationMin} min
                                </Badge>
                              </div>
                              <p className="mt-0.5 text-[13px] text-[#6c6c77]">
                                {req.requesterHandle} · {req.requesterBadge}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1.5">
                            <span className="text-[16px] font-semibold text-[#353241]">
                              {formatInr(req.priceInr)}
                            </span>
                            <Badge
                              variant="warning"
                              icon={
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={ASSETS.icons.clock}
                                  alt=""
                                  className="size-3"
                                />
                              }
                            >
                              {req.respondInLabel}
                            </Badge>
                          </div>
                        </div>

                        {/* Meta Row */}
                        <div className="mt-4 flex flex-col gap-2">
                          <div className="flex items-center gap-2 text-[13px] font-medium text-[#353241]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={ASSETS.icons.calendar}
                              alt=""
                              className="size-3.5"
                            />
                            <span>
                              {req.dateLabel} · {req.timeRangeLabel}
                            </span>
                          </div>

                          {req.conflictNote && (
                            <div className="inline-flex w-fit items-center gap-1.5 rounded-[6px] bg-[#fff5eb] px-2.5 py-1 text-[12px] text-[#8a4b00]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={ASSETS.icons.clock}
                                alt=""
                                className="size-3 shrink-0"
                              />
                              <span>{req.conflictNote}</span>
                            </div>
                          )}

                          <p className="line-clamp-1 text-[14px] text-[#5f5f69]">
                            “{req.message}”
                          </p>
                        </div>

                        {/* Actions Row */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => setSelectedRequest(req)}
                            className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#353241] hover:underline cursor-pointer"
                          >
                            <span>View details</span>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={ASSETS.icons.caretRight}
                              alt=""
                              className="size-3"
                            />
                          </button>

                          <div className="flex items-center gap-2">
                            <Button
                              variant="secondary"
                              size="sm"
                              disabled={busyId === req.id}
                              onClick={() => setDeclineTarget(req)}
                            >
                              Decline
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              loading={busyId === req.id}
                              onClick={() => handleAccept(req)}
                              leftIcon={
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={ASSETS.icons.checkInverse}
                                  alt=""
                                  className="size-3.5"
                                />
                              }
                            >
                              Accept
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </section>

              {/* UPCOMING CALLS */}
              <section aria-label="Upcoming calls" className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <h2 className="text-[12px] font-semibold tracking-wider text-[#5f5f69] uppercase">
                    UPCOMING
                  </h2>
                  <span className="inline-flex h-[18px] min-w-[22px] items-center justify-center rounded-full bg-[#f1f0ec] px-1.5 text-[11px] font-semibold text-[#353241]">
                    {activeUpcoming.length}
                  </span>
                </div>

                <div className="overflow-visible rounded-[16px] border border-[#e2e0e6] bg-white divide-y divide-[#f0eeeb]">
                  {activeUpcoming.length === 0 ? (
                    <div className="p-6 text-center text-[14px] text-[#6c6c77]">
                      No upcoming {audience} calls scheduled.
                    </div>
                  ) : (
                    activeUpcoming.map((call) => {
                      const canJoin =
                        call.callState === "join_window" ||
                        call.callState === "live";

                      return (
                        <div
                          key={call.id}
                          className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                        >
                          <div className="flex min-w-0 items-center gap-4">
                            <div className="flex h-[54px] w-[56px] shrink-0 flex-col items-center justify-center rounded-[10px] bg-[#f5f6f9]">
                              <span className="text-[10px] font-semibold text-[#6c6c77]">
                                {call.dayOfWeek}
                              </span>
                              <span className="text-[18px] font-semibold text-[#353241]">
                                {call.dayNumber}
                              </span>
                            </div>

                            <div className="flex min-w-0 items-center gap-2.5">
                              <Avatar
                                name={call.participantName}
                                size="xs"
                                tone="dark"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-[14px] font-semibold text-[#353241]">
                                  {call.participantName}
                                </p>
                                <div className="mt-0.5 flex items-center gap-1.5 text-[13px] text-[#5f5f69]">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={
                                      call.format === "Video"
                                        ? ASSETS.icons.videoCamera
                                        : ASSETS.icons.phone
                                    }
                                    alt=""
                                    className="size-3.5 shrink-0"
                                  />
                                  <span className="truncate">
                                    {call.timeRangeLabel} · {call.format} ·{" "}
                                    {call.durationMin} min ·{" "}
                                    {formatInr(call.priceInr)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5">
                            {call.callState === "live" && (
                              <Badge variant="live">
                                {call.liveDurationLabel ||
                                  "Live · started 2 min ago"}
                              </Badge>
                            )}

                            {call.callState === "join_window" && (
                              <Badge
                                variant="violet"
                                icon={
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={ASSETS.icons.clock}
                                    alt=""
                                    className="size-3"
                                  />
                                }
                              >
                                {call.startsInLabel || "Starts in 8 min"}
                              </Badge>
                            )}

                            {call.callState === "scheduled" &&
                              call.startsInLabel && (
                                <Badge
                                  variant="neutral"
                                  icon={
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={ASSETS.icons.clock}
                                      alt=""
                                      className="size-3"
                                    />
                                  }
                                >
                                  {call.startsInLabel}
                                </Badge>
                              )}

                            {canJoin ? (
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => onJoinCall(call)}
                                leftIcon={
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={ASSETS.icons.videoCamera}
                                    alt=""
                                    className="size-3.5 invert"
                                  />
                                }
                              >
                                Join
                              </Button>
                            ) : (
                              !call.startsInLabel && (
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() =>
                                    setSelectedUpcomingDetail(call)
                                  }
                                >
                                  Details
                                </Button>
                              )
                            )}

                            {/* ⋯ More Menu (C49) */}
                            <Popover
                              open={openMenuCallId === call.id}
                              onClose={() => setOpenMenuCallId(null)}
                              className="w-[196px] p-1.5"
                              trigger={
                                <button
                                  type="button"
                                  onClick={() =>
                                    setOpenMenuCallId((prev) =>
                                      prev === call.id ? null : call.id
                                    )
                                  }
                                  aria-label={`More actions for ${call.participantName}`}
                                  className="inline-flex size-[34px] items-center justify-center rounded-[8px] border border-[#e2e0e6] bg-white text-[16px] text-[#353241] hover:bg-[#fafaf8] cursor-pointer"
                                >
                                  ⋯
                                </button>
                              }
                            >
                              <div className="flex flex-col gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuCallId(null);
                                    setSelectedUpcomingDetail(call);
                                  }}
                                  className="w-full rounded-[6px] px-3 py-2 text-left text-[13px] text-[#353241] hover:bg-[#f1f0ec] cursor-pointer"
                                >
                                  View details
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuCallId(null);
                                    onUpdateCallState(call.id, "join_window");
                                  }}
                                  className="w-full rounded-[6px] px-3 py-2 text-left text-[13px] text-[#592eff] hover:bg-[#f4effe] cursor-pointer"
                                >
                                  Preview 10m window (C48)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuCallId(null);
                                    onUpdateCallState(call.id, "live");
                                  }}
                                  className="w-full rounded-[6px] px-3 py-2 text-left text-[13px] text-[#592eff] hover:bg-[#f4effe] cursor-pointer"
                                >
                                  Preview live state (C50)
                                </button>
                                <div className="my-1 h-px bg-[#f0eeeb]" />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuCallId(null);
                                    onCancelUpcoming(call);
                                  }}
                                  className="w-full rounded-[6px] px-3 py-2 text-left text-[13px] font-medium text-[#e5484d] hover:bg-[#fff5f5] cursor-pointer"
                                >
                                  Cancel call
                                </button>
                              </div>
                            </Popover>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            </>
          )}
        </div>

        {/* Right Column (340px) */}
        <aside className="flex flex-col gap-4">
          {/* Stats Cards (3:4596) */}
          <div className="grid grid-cols-2 gap-4">
            <Card padding="sm" className="rounded-[14px]">
              <div className="flex items-start gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ASSETS.icons.bell} alt="" className="mt-0.5 size-4" />
                <p className="text-[12px] font-medium leading-[16px] text-[#5f5f69]">
                  Needs your response
                </p>
              </div>
              <p className="mt-3 text-[26px] font-semibold text-[#353241]">
                {totalPendingCount}
              </p>
              <p className="mt-1 text-[12px] text-[#6c6c77]">
                {allPendingFans} from fans · {allPendingBrands} from brands
              </p>
            </Card>

            <Card padding="sm" className="rounded-[14px]">
              <div className="flex items-start gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ASSETS.icons.calendar}
                  alt=""
                  className="mt-0.5 size-4"
                />
                <p className="text-[12px] font-medium leading-[16px] text-[#5f5f69]">
                  Upcoming this week
                </p>
              </div>
              <p className="mt-3 text-[26px] font-semibold text-[#353241]">
                {totalUpcomingCount}
              </p>
              <p className="mt-1 text-[12px] text-[#6c6c77]">
                Next: {nextCall ? `${nextCall.dateLabel}, 4:00 PM` : "None"}
              </p>
            </Card>
          </div>

          <Card padding="md" className="rounded-[14px]">
            <div className="flex items-center gap-2 text-[13px] font-medium text-[#5f5f69]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ASSETS.icons.wallet} alt="" className="size-4" />
              <span>Earned from calls · Oct</span>
            </div>
            <p className="mt-2 text-[26px] font-semibold text-[#353241]">
              ₹24,300
            </p>
            <p className="mt-1 text-[12px] font-medium text-[#339933]">
              +18% vs September
            </p>
          </Card>

          {/* Next Call Card (3:4616) */}
          {nextCall && (
            <Card padding="md" className="rounded-[14px]">
              <div className="flex items-center justify-between">
                <Badge variant="violet">Next call</Badge>
                <span className="text-[12px] font-medium text-[#5f5f69]">
                  {nextCall.callState === "live"
                    ? "Live now"
                    : nextCall.callState === "join_window"
                      ? "in 8 min"
                      : "in 2h 15m"}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <Avatar name={nextCall.participantName} size="md" tone="dark" />
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold text-[#353241]">
                    {nextCall.participantName}
                  </p>
                  <p className="text-[12px] text-[#5f5f69]">
                    {nextCall.dateLabel} · 4:00 PM · {nextCall.format} ·{" "}
                    {nextCall.durationMin} min
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <Button
                  variant={
                    nextCall.callState === "scheduled" ? "secondary" : "primary"
                  }
                  size="sm"
                  fullWidth
                  onClick={() => onJoinCall(nextCall)}
                >
                  {nextCall.callState === "live" ? "Join now" : "Open lobby"}
                </Button>
              </div>
              <p className="mt-2.5 text-[12px] text-[#6c6c77]">
                Lobby opens 10 minutes before the call starts.
              </p>
            </Card>
          )}

          {/* AI Banner (3:4631) */}
          <div className="flex items-center justify-between gap-3 rounded-[14px] border border-[#e1d7fd] bg-[#f8f5ff] p-4">
            <div className="flex items-start gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ASSETS.icons.sparkle}
                alt=""
                className="mt-0.5 size-4 shrink-0"
              />
              <p className="text-[12px] leading-[17px] text-[#353241]">
                Your AI agent spoke with 2 brands — Zomato &amp; Mamaearth
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAudience("brands")}
              className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-[#592eff] hover:underline cursor-pointer"
            >
              <span>Brands</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ASSETS.icons.caretRight} alt="" className="size-3" />
            </button>
          </div>

          {/* Booking Link Card (3:4886) */}
          <Card padding="md" className="rounded-[14px]">
            <h3 className="text-[15px] font-semibold text-[#353241]">
              Your booking link
            </h3>
            <p className="mt-1.5 text-[13px] leading-[19px] text-[#5f5f69]">
              One link for everyone — bio, stories, emails.
            </p>
            <div className="mt-3.5 flex items-center justify-between gap-2 rounded-[10px] border border-[#e2e0e6] bg-[#fafaf8] px-3 py-2">
              <div className="flex min-w-0 items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ASSETS.icons.linkSimple}
                  alt=""
                  className="size-3.5 shrink-0"
                />
                <span className="truncate text-[13px] text-[#353241]">
                  creator.link/{username}
                </span>
              </div>
              <Button variant="secondary" size="sm" onClick={onCopyBookingLink}>
                Copy
              </Button>
            </div>
            <button
              type="button"
              onClick={onOpenBookingPreview}
              className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#5f5f69] hover:text-[#353241] cursor-pointer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ASSETS.icons.arrowUpRight}
                alt=""
                className="size-3"
              />
              <span>Preview booking page</span>
            </button>
          </Card>
        </aside>
      </div>

      {/* C23 Request Details Side Panel */}
      <RequestDetailsDrawer
        request={selectedRequest}
        accepting={busyId !== null && busyId === selectedRequest?.id}
        onClose={() => setSelectedRequest(null)}
        onDecline={(req) => setDeclineTarget(req)}
        onAccept={handleAccept}
      />

      {/* C36 Decline Request Modal */}
      <DeclineRequestModal
        request={declineTarget}
        submitting={busyId !== null && busyId === declineTarget?.id}
        onClose={() => setDeclineTarget(null)}
        onConfirmDecline={handleDeclineConfirm}
      />

      {/* Upcoming Call Detail Modal */}
      <Modal
        open={selectedUpcomingDetail !== null}
        onClose={() => setSelectedUpcomingDetail(null)}
        title={selectedUpcomingDetail?.participantName}
        subtitle={
          selectedUpcomingDetail
            ? `${selectedUpcomingDetail.dateLabel} · ${selectedUpcomingDetail.timeRangeLabel}`
            : undefined
        }
      >
        {selectedUpcomingDetail && (
          <div className="flex flex-col gap-4 text-[14px] text-[#353241]">
            <p>
              Format:{" "}
              <strong>
                {selectedUpcomingDetail.format} ·{" "}
                {selectedUpcomingDetail.durationMin} min
              </strong>
            </p>
            <p>
              Fee:{" "}
              <strong>{formatInr(selectedUpcomingDetail.priceInr)}</strong>
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="secondary"
                onClick={() => setSelectedUpcomingDetail(null)}
              >
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  const target = selectedUpcomingDetail;
                  setSelectedUpcomingDetail(null);
                  onJoinCall(target);
                }}
              >
                Open lobby
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Schedule Brand Call Modal */}
      <Modal
        open={brandScheduleModalOpen}
        onClose={() => setBrandScheduleModalOpen(false)}
        title="Schedule a brand call"
        subtitle="Share your booking link or review incoming brand inquiries."
      >
        <div className="flex flex-col gap-4">
          <p className="text-[14px] text-[#5f5f69]">
            You currently have <strong>{allPendingBrands}</strong> pending brand
            call requests waiting for your response.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setBrandScheduleModalOpen(false)}
            >
              Close
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setBrandScheduleModalOpen(false);
                setAudience("brands");
              }}
            >
              View Brand Requests
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

