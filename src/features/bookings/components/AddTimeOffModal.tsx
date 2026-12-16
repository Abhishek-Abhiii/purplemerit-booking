"use client";

import React, { useMemo, useState } from "react";
import { ASSETS } from "@/lib/assets";
import { cn } from "@/lib/cn";
import { DateOverride, UpcomingCall } from "@/types/booking";
import { Button, Input, Modal } from "@/components/ui";

export interface AddTimeOffModalProps {
  open: boolean;
  existingOverrides: DateOverride[];
  upcomingCalls: UpcomingCall[];
  onClose: () => void;
  onAddOverride: (override: DateOverride) => Promise<void>;
}

// October 2026 starts on Thursday (offset 4 from Sunday)
const OCT_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const WEEKDAY_HEADERS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const LEADING_BLANKS = 4;

function formatOctDay(day: number): string {
  const date = new Date(Date.UTC(2026, 9, day));
  const weekday = date.toLocaleDateString("en-US", {
    weekday: "short",
    timeZone: "UTC",
  });
  return `${weekday}, Oct ${day}`;
}

export function AddTimeOffModal({
  open,
  existingOverrides,
  upcomingCalls,
  onClose,
  onAddOverride,
}: AddTimeOffModalProps) {
  const [rangeStart, setRangeStart] = useState<number>(20);
  const [rangeEnd, setRangeEnd] = useState<number>(22);
  const [selectingSecond, setSelectingSecond] = useState(false);
  const [note, setNote] = useState("Goa shoot");
  const [saving, setSaving] = useState(false);

  const blockedDays = useMemo(() => {
    const set = new Set<number>();
    existingOverrides.forEach((ovr) => {
      const s = Number(ovr.startDate.split("-")[2]);
      const e = Number(ovr.endDate.split("-")[2]);
      if (!Number.isNaN(s) && !Number.isNaN(e)) {
        for (let d = s; d <= e; d += 1) set.add(d);
      }
    });
    return set;
  }, [existingOverrides]);

  const startDay = Math.min(rangeStart, rangeEnd);
  const endDay = Math.max(rangeStart, rangeEnd);
  const totalDays = endDay - startDay + 1;

  const affectedCalls = useMemo(() => {
    return upcomingCalls.filter((call) => {
      if (call.callState === "cancelled") return false;
      const parts = call.isoDate.split("-");
      const dayNum = Number(parts[2]);
      return (
        parts[0] === "2026" &&
        parts[1] === "10" &&
        dayNum >= startDay &&
        dayNum <= endDay
      );
    });
  }, [upcomingCalls, startDay, endDay]);

  const handleDayClick = (day: number) => {
    if (!selectingSecond) {
      setRangeStart(day);
      setRangeEnd(day);
      setSelectingSecond(true);
    } else {
      setRangeEnd(day);
      setSelectingSecond(false);
    }
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const pad = (n: number) => String(n).padStart(2, "0");
      await onAddOverride({
        id: `ovr-${Date.now()}`,
        monthLabel: "OCT",
        daysLabel: startDay === endDay ? `${startDay}` : `${startDay}–${endDay}`,
        startDate: `2026-10-${pad(startDay)}`,
        endDate: `2026-10-${pad(endDay)}`,
        title: note.trim() || "Time off",
        subtitle: "Unavailable all day",
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add time off"
      subtitle="Pick a date or range when fans and brands can’t book calls."
      maxWidthClassName="max-w-[560px]"
    >
      <div className="flex flex-col gap-5">
        {/* Calendar Card */}
        <div className="rounded-[12px] border border-[#e2e0e6] bg-white p-4">
          <div className="flex items-center justify-between px-1 pb-3">
            <span className="text-[14px] font-semibold text-[#353241]">
              October 2026
            </span>
            <span className="text-[12px] text-[#6c6c77]">
              Click a start &amp; end day
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[#6c6c77]">
            {WEEKDAY_HEADERS.map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {Array.from({ length: LEADING_BLANKS }).map((_, idx) => (
              <div key={`blank-${idx}`} className="h-[36px]" />
            ))}
            {OCT_DAYS.map((day) => {
              const inRange = day >= startDay && day <= endDay;
              const isEdge = day === startDay || day === endDay;
              const isBlocked = blockedDays.has(day);

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleDayClick(day)}
                  className={cn(
                    "relative flex h-[36px] items-center justify-center rounded-[8px] text-[13px] transition-colors cursor-pointer",
                    isEdge
                      ? "bg-[#18171d] font-semibold text-white"
                      : inRange
                        ? "bg-[#f1f0ec] font-medium text-[#353241]"
                        : isBlocked
                          ? "bg-[#fafaf8] text-[#929292] line-through hover:bg-[#f1f0ec]"
                          : "text-[#353241] hover:bg-[#fafaf8]"
                  )}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {existingOverrides.length > 0 && (
            <p className="mt-3 text-[12px] text-[#6c6c77]">
              {existingOverrides
                .map((o) => `Oct ${o.daysLabel} is already off (${o.title})`)
                .join(" · ")}
            </p>
          )}
        </div>

        {/* Summary Chip (3:8297) */}
        <div className="flex items-center gap-2 rounded-[10px] border border-[#f0eeeb] bg-[#fafaf8] px-3.5 py-2.5 text-[13px] font-medium text-[#353241]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ASSETS.icons.calendar} alt="" className="size-3.5" />
          <span>
            {startDay === endDay
              ? `${formatOctDay(startDay)} · 1 day off`
              : `${formatOctDay(startDay)} – ${formatOctDay(endDay)} · ${totalDays} days off`}
          </span>
        </div>

        {/* Note input */}
        <Input
          label="Note for yourself (optional)"
          inputSize="md"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Travelling, Goa shoot"
        />

        {/* Affected Calls Warning (3:8304) */}
        {affectedCalls.length > 0 && (
          <div className="rounded-[12px] border border-[#f5d0a9] bg-[#fff8ef] p-4">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[#8a4b00]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ASSETS.icons.warning} alt="" className="size-3.5" />
              <span>
                {affectedCalls.length} confirmed{" "}
                {affectedCalls.length === 1 ? "call falls" : "calls fall"} on
                these days
              </span>
            </div>
            <ul className="mt-2.5 flex flex-col gap-1.5 text-[13px]">
              {affectedCalls.map((call) => (
                <li key={call.id} className="flex items-center gap-2">
                  <span className="font-semibold text-[#353241]">
                    {call.participantName}
                  </span>
                  <span className="text-[#5f5f69]">
                    {call.dateLabel} · {call.timeRangeLabel.split("–")[0].trim()}{" "}
                    · {call.format}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2.5 text-[12px] leading-[17px] text-[#8a4b00]">
              These calls stay booked. If you can’t make them, cancel from
              Calls.
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5">
          <Button variant="secondary" disabled={saving} onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" loading={saving} onClick={handleSubmit}>
            Add time off
          </Button>
        </div>
      </div>
    </Modal>
  );
}

