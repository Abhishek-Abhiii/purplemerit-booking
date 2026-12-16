"use client";

import React from "react";
import { ASSETS } from "@/lib/assets";
import { UpcomingCall } from "@/types/booking";
import { Avatar, Button } from "@/components/ui";

export interface CallNotificationWidgetProps {
  call: UpcomingCall | null;
  onDismiss: () => void;
  onRemindLater: () => void;
  onJoinCall: (call: UpcomingCall) => void;
}

export function CallNotificationWidget({
  call,
  onDismiss,
  onRemindLater,
  onJoinCall,
}: CallNotificationWidgetProps) {
  if (!call || (call.callState !== "join_window" && call.callState !== "live")) {
    return null;
  }

  const isLive = call.callState === "live";
  const firstName = call.participantName.split(" ")[0] || call.participantName;

  return (
    <div
      role="region"
      aria-label="Upcoming call notification"
      className="fixed top-5 right-5 z-40 w-[340px] sm:w-[360px] rounded-[14px] border border-[#e2e0e6] bg-white p-[17px] shadow-[0px_8px_24px_rgba(0,0,0,0.14)]"
    >
      <div className="flex items-start gap-3">
        <Avatar name={call.participantName} size="md" tone="dark" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            {isLive && (
              <span className="inline-block size-2 rounded-full bg-[#e5484d] animate-pulse" />
            )}
            <p
              className={`text-[11px] font-semibold tracking-wider uppercase ${
                isLive ? "text-[#e5484d]" : "text-[#592eff]"
              }`}
            >
              {isLive ? "LIVE NOW" : "STARTS IN 10 MIN"}
            </p>
          </div>
          <p className="mt-0.5 text-[14px] font-semibold leading-[19px] text-[#353241]">
            {isLive
              ? `${firstName} is waiting — your call has started`
              : `Your call with ${firstName} is coming up`}
          </p>
          <p className="mt-1 text-[12px] text-[#5f5f69]">
            {call.participantName} · {call.format} · {call.durationMin} min
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss call notification"
          className="text-[13px] text-[#6c6c77] hover:text-[#353241] cursor-pointer"
        >
          ✕
        </button>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={isLive ? onDismiss : onRemindLater}
        >
          {isLive ? "Dismiss" : "Remind me in 5 min"}
        </Button>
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
          {isLive ? "Join now" : "Open lobby"}
        </Button>
      </div>
    </div>
  );
}

