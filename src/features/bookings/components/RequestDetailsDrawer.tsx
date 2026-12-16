"use client";

import React from "react";
import { ASSETS } from "@/lib/assets";
import { formatInr } from "@/lib/validators";
import { CallRequest } from "@/types/booking";
import { Avatar, Badge, Button, SideDrawer } from "@/components/ui";

export interface RequestDetailsDrawerProps {
  request: CallRequest | null;
  accepting?: boolean;
  onClose: () => void;
  onDecline: (request: CallRequest) => void;
  onAccept: (request: CallRequest) => void;
}

export function RequestDetailsDrawer({
  request,
  accepting = false,
  onClose,
  onDecline,
  onAccept,
}: RequestDetailsDrawerProps) {
  if (!request) return null;

  const firstName = request.requesterName.split(" ")[0] || request.requesterName;

  return (
    <SideDrawer
      open={Boolean(request)}
      onClose={onClose}
      footer={
        <div className="flex items-center justify-end gap-2.5">
          <Button
            variant="secondary"
            disabled={accepting}
            onClick={() => onDecline(request)}
          >
            Decline
          </Button>
          <Button
            variant="primary"
            loading={accepting}
            onClick={() => onAccept(request)}
          >
            Accept
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        {/* Header matching Figma 3:4369 */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <Avatar name={request.requesterName} size="lg" tone="violet" />
            <div>
              <h2 className="text-[20px] font-semibold leading-[26px] text-[#353241]">
                {request.requesterName}
              </h2>
              <p className="mt-0.5 text-[13px] text-[#5f5f69]">
                {request.requesterHandle} · {request.memberSince}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <Badge variant="neutral">{request.requesterBadge}</Badge>
                <Badge
                  variant="warning"
                  icon={
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={ASSETS.icons.clock} alt="" className="size-3" />
                  }
                >
                  {request.respondInLabel}
                </Badge>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close request details"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-[8px] text-[15px] text-[#5f5f69] hover:bg-[#f0eeeb] hover:text-[#353241] cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="h-px w-full bg-[#f0eeeb]" />

        {/* Details rows matching Figma 3:4383 */}
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-[#f5f6f9]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  request.format === "Video"
                    ? ASSETS.icons.videoCamera
                    : ASSETS.icons.phone
                }
                alt=""
                className="size-4"
              />
            </div>
            <div>
              <p className="text-[12px] text-[#6c6c77]">Call</p>
              <p className="text-[14px] font-medium text-[#353241]">
                {request.format} call · {request.durationMin} min
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-[#f5f6f9]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ASSETS.icons.calendar} alt="" className="size-4" />
            </div>
            <div>
              <p className="text-[12px] text-[#6c6c77]">When</p>
              <p className="text-[14px] font-medium text-[#353241]">
                {request.fullWhenLabel}
              </p>
              {request.conflictNote && (
                <p className="mt-1 text-[12px] text-[#8a4b00]">
                  {request.conflictNote}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-[#f5f6f9]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ASSETS.icons.wallet} alt="" className="size-4" />
            </div>
            <div>
              <p className="text-[12px] text-[#6c6c77]">Payment</p>
              <p className="text-[14px] font-medium text-[#353241]">
                {formatInr(request.priceInr)} paid
              </p>
              <p className="mt-1 text-[12px] leading-[17px] text-[#5f5f69]">
                Held safely until you accept. Refunded automatically if you
                decline or don&apos;t respond within 48 hours.
              </p>
            </div>
          </div>
        </div>

        {/* Message Box */}
        <div className="rounded-[12px] border border-[#f0eeeb] bg-[#fafaf8] p-4">
          <p className="text-[12px] font-medium text-[#6c6c77]">
            Message from {firstName}
          </p>
          <p className="mt-1.5 text-[14px] leading-[21px] text-[#353241]">
            “{request.message}”
          </p>
        </div>
      </div>
    </SideDrawer>
  );
}

