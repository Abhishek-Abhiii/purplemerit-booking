"use client";

import React, { useState } from "react";
import { ASSETS } from "@/lib/assets";
import { cn } from "@/lib/cn";
import { formatInr } from "@/lib/validators";
import { CallRequest } from "@/types/booking";
import { Button, Checkbox, Modal, Textarea } from "@/components/ui";

const DECLINE_REASONS = [
  "I’m not available then",
  "Not something I offer",
  "Fully booked this week",
  "Other",
];

export interface DeclineRequestModalProps {
  request: CallRequest | null;
  submitting?: boolean;
  onClose: () => void;
  onConfirmDecline: (payload: {
    request: CallRequest;
    reason: string;
    note: string;
    sendBookingLink: boolean;
  }) => void;
}

export function DeclineRequestModal({
  request,
  submitting = false,
  onClose,
  onConfirmDecline,
}: DeclineRequestModalProps) {
  const [selectedReason, setSelectedReason] = useState(DECLINE_REASONS[0]);
  const [note, setNote] = useState("");
  const [sendBookingLink, setSendBookingLink] = useState(true);

  if (!request) return null;

  const firstName = request.requesterName.split(" ")[0] || request.requesterName;

  return (
    <Modal
      open={Boolean(request)}
      onClose={onClose}
      title={`Decline ${firstName}’s request?`}
      subtitle={`${request.dateLabel} · ${request.timeRangeLabel} · ${request.format} · ${request.durationMin} min · ${formatInr(request.priceInr)}`}
      maxWidthClassName="max-w-[560px]"
    >
      <div className="flex flex-col gap-5">
        {/* Reason chips (3:4904) */}
        <div>
          <p className="text-[13px] font-semibold text-[#353241]">Reason</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {DECLINE_REASONS.map((reason) => {
              const active = selectedReason === reason;
              return (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setSelectedReason(reason)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer",
                    active
                      ? "border-[#18171d] bg-[#18171d] text-white"
                      : "border-[#e2e0e6] bg-white text-[#353241] hover:bg-[#fafaf8]"
                  )}
                >
                  {reason}
                </button>
              );
            })}
          </div>
        </div>

        {/* Message field (3:4915) */}
        <Textarea
          label={`Message for ${firstName}`}
          labelRight={
            <span className="text-[12px] text-[#6c6c77]">(optional)</span>
          }
          hint={`${firstName} will see this. A short note on why helps keep the relationship warm.`}
          placeholder={`e.g. “So sorry ${firstName}, I’m travelling that week — feel free to pick another slot!”`}
          rows={3}
          maxLength={300}
          showCount
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        {/* Send booking link checkbox (3:4927) */}
        <Checkbox
          size="sm"
          checked={sendBookingLink}
          onChange={setSendBookingLink}
          label={`Send my booking link so ${firstName} can pick another time`}
          description="They’ll see your open times for the next 30 days."
        />

        {/* Refund callout (3:4933) */}
        <div className="flex items-center gap-2.5 rounded-[10px] border border-[#f0eeeb] bg-[#fafaf8] px-3.5 py-2.5 text-[13px] text-[#353241]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ASSETS.icons.wallet} alt="" className="size-4 shrink-0" />
          <span>
            {firstName} gets their {formatInr(request.priceInr)} back
            automatically.
          </span>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <Button variant="secondary" disabled={submitting} onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={submitting}
            onClick={() =>
              onConfirmDecline({
                request,
                reason: selectedReason,
                note: note.trim(),
                sendBookingLink,
              })
            }
          >
            Decline request
          </Button>
        </div>
      </div>
    </Modal>
  );
}

