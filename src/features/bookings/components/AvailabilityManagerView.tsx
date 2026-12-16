"use client";

import React, { useMemo, useState } from "react";
import { ASSETS } from "@/lib/assets";
import { cn } from "@/lib/cn";
import {
  BookingRules,
  BookingsDashboardState,
  DateOverride,
  DayAvailability,
  DayOfWeek,
} from "@/types/booking";
import {
  Button,
  Card,
  Checkbox,
  Popover,
  Select,
  Tabs,
} from "@/components/ui";
import { AddTimeOffModal } from "./AddTimeOffModal";
import { CopyHoursPopover } from "./CopyHoursPopover";

const TIME_SLOTS = [
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
  "6:00 PM",
  "6:30 PM",
  "7:00 PM",
  "7:30 PM",
  "8:00 PM",
  "8:30 PM",
  "9:00 PM",
];

const TIMEZONE_OPTIONS = [
  { value: "Asia/Kolkata (IST)", label: "Asia/Kolkata (IST)" },
  { value: "America/New_York (EST)", label: "America/New_York (EST)" },
  { value: "Europe/London (GMT)", label: "Europe/London (GMT)" },
  { value: "Asia/Singapore (SGT)", label: "Asia/Singapore (SGT)" },
];

const BREAK_OPTIONS = [
  { value: "No break", label: "No break" },
  { value: "15 min", label: "15 min" },
  { value: "30 min", label: "30 min" },
];

const NOTICE_OPTIONS = [
  { value: "4 hours", label: "4 hours" },
  { value: "12 hours", label: "12 hours" },
  { value: "24 hours", label: "24 hours" },
  { value: "48 hours", label: "48 hours" },
];

const WINDOW_OPTIONS = [
  { value: "14 days ahead", label: "14 days ahead" },
  { value: "30 days ahead", label: "30 days ahead" },
  { value: "60 days ahead", label: "60 days ahead" },
];

function toMinutes(slot: string): number {
  const [time, meridiem] = slot.split(" ");
  const [hStr, mStr] = time.split(":");
  let h = Number(hStr);
  const m = Number(mStr);
  if (meridiem === "PM" && h !== 12) h += 12;
  if (meridiem === "AM" && h === 12) h = 0;
  return h * 60 + m;
}

export interface AvailabilityManagerViewProps {
  bookings: BookingsDashboardState;
  draftTimezone: string;
  draftHours: DayAvailability[];
  draftRules: BookingRules;
  isDirty: boolean;
  saving: boolean;
  onChangeTimezone: (tz: string) => void;
  onChangeHours: (hours: DayAvailability[]) => void;
  onChangeRules: (rules: BookingRules) => void;
  onBackToCalls: () => void;
  onSave: () => Promise<void>;
  onAddOverride: (override: DateOverride) => Promise<void>;
  onRemoveOverride: (overrideId: string) => Promise<void>;
  onRequestUnsavedGuard: (onProceed: () => void) => void;
}

export function AvailabilityManagerView({
  bookings,
  draftTimezone,
  draftHours,
  draftRules,
  isDirty,
  saving,
  onChangeTimezone,
  onChangeHours,
  onChangeRules,
  onBackToCalls,
  onSave,
  onAddOverride,
  onRemoveOverride,
  onRequestUnsavedGuard,
}: AvailabilityManagerViewProps) {
  const [activeTab, setActiveTab] = useState<"availability" | "pricing">(
    "availability"
  );
  const [addingForDay, setAddingForDay] = useState<DayOfWeek | null>(null);
  const [newStart, setNewStart] = useState("7:00 PM");
  const [newEnd, setNewEnd] = useState("9:00 PM");
  const [copyOpenDay, setCopyOpenDay] = useState<DayOfWeek | null>(null);
  const [timeOffModalOpen, setTimeOffModalOpen] = useState(false);

  const [voiceRate, setVoiceRate] = useState("800");
  const [videoRate, setVideoRate] = useState("1500");
  const [brandRate, setBrandRate] = useState("8500");

  const handleTabSwitch = (nextTab: "availability" | "pricing") => {
    if (nextTab === activeTab) return;
    if (activeTab === "availability" && isDirty) {
      onRequestUnsavedGuard(() => setActiveTab(nextTab));
      return;
    }
    setActiveTab(nextTab);
  };

  const handleBack = () => {
    if (isDirty) {
      onRequestUnsavedGuard(onBackToCalls);
      return;
    }
    onBackToCalls();
  };

  const toggleDayEnabled = (day: DayOfWeek, enabled: boolean) => {
    onChangeHours(
      draftHours.map((d) => {
        if (d.day !== day) return d;
        return {
          ...d,
          enabled,
          blocks:
            enabled && d.blocks.length === 0
              ? [{ id: `${day.toLowerCase()}-1`, start: "10:00 AM", end: "1:00 PM" }]
              : d.blocks,
        };
      })
    );
  };

  const removeBlock = (day: DayOfWeek, blockId: string) => {
    onChangeHours(
      draftHours.map((d) => {
        if (d.day !== day) return d;
        const nextBlocks = d.blocks.filter((b) => b.id !== blockId);
        return {
          ...d,
          enabled: nextBlocks.length > 0,
          blocks: nextBlocks,
        };
      })
    );
  };

  const confirmAddBlock = (day: DayOfWeek) => {
    if (toMinutes(newEnd) <= toMinutes(newStart)) return;
    onChangeHours(
      draftHours.map((d) => {
        if (d.day !== day) return d;
        return {
          ...d,
          enabled: true,
          blocks: [
            ...d.blocks,
            { id: `${day.toLowerCase()}-${Date.now()}`, start: newStart, end: newEnd },
          ],
        };
      })
    );
    setAddingForDay(null);
  };

  const applyCopyHours = (source: DayAvailability, targetDays: DayOfWeek[]) => {
    onChangeHours(
      draftHours.map((d) => {
        if (!targetDays.includes(d.day)) return d;
        return {
          ...d,
          enabled: source.enabled,
          blocks: source.blocks.map((b, idx) => ({
            id: `${d.day.toLowerCase()}-copy-${Date.now()}-${idx}`,
            start: b.start,
            end: b.end,
          })),
        };
      })
    );
    setCopyOpenDay(null);
  };

  const editingDayObj = useMemo(
    () => draftHours.find((d) => d.day === addingForDay) || null,
    [draftHours, addingForDay]
  );

  const isSlotInUse = (slot: string): boolean => {
    if (!editingDayObj) return false;
    const mins = toMinutes(slot);
    return editingDayObj.blocks.some(
      (b) => mins >= toMinutes(b.start) && mins < toMinutes(b.end)
    );
  };

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Back Link (3:6805) */}
      <button
        type="button"
        onClick={handleBack}
        className="inline-flex w-fit items-center gap-1.5 text-[14px] font-medium text-[#5f5f69] hover:text-[#353241] cursor-pointer"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ASSETS.icons.arrowLeft} alt="" className="size-3.5" />
        <span>Calls</span>
      </button>

      {/* Header (3:6808) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-[34px] text-[#353241]">
            Manage availability
          </h1>
          <p className="mt-1 text-[14px] text-[#5f5f69]">
            Set when fans and brands can book video or voice calls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Select
            size="md"
            aria-label="Timezone"
            value={draftTimezone}
            onChange={(e) => onChangeTimezone(e.target.value)}
            options={TIMEZONE_OPTIONS}
            leftIcon={
              // eslint-disable-next-line @next/next/no-img-element
              <img src={ASSETS.icons.globe} alt="" className="size-3.5" />
            }
          />
          <Button
            variant="primary"
            size="md"
            loading={saving}
            disabled={!isDirty && !saving}
            onClick={onSave}
          >
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </div>

      {/* Tabs: Availability | Pricing (3:8052) */}
      <div>
        <Tabs
          value={activeTab}
          onChange={handleTabSwitch}
          items={[
            {
              value: "availability",
              label: "Availability",
              icon: (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ASSETS.icons.calendar} alt="" className="size-4" />
              ),
            },
            {
              value: "pricing",
              label: "Pricing",
              icon: (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={ASSETS.icons.currencyDollar}
                  alt=""
                  className="size-4"
                />
              ),
            },
          ]}
        />
      </div>

      {activeTab === "pricing" ? (
        <Card padding="lg" className="max-w-[716px]">
          <h2 className="text-[18px] font-semibold text-[#353241]">
            1:1 Call Pricing
          </h2>
          <p className="mt-1 text-[14px] text-[#5f5f69]">
            Configure what fans and brands pay per session.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="flex flex-col gap-1.5 rounded-[12px] border border-[#e2e0e6] p-4">
              <span className="text-[13px] font-medium text-[#5f5f69]">
                Voice · 15 min
              </span>
              <div className="flex items-center gap-1 text-[18px] font-semibold text-[#353241]">
                <span>₹</span>
                <input
                  type="number"
                  value={voiceRate}
                  onChange={(e) => setVoiceRate(e.target.value)}
                  className="w-full bg-transparent focus:outline-none"
                />
              </div>
            </label>
            <label className="flex flex-col gap-1.5 rounded-[12px] border border-[#e2e0e6] p-4">
              <span className="text-[13px] font-medium text-[#5f5f69]">
                Video · 30 min
              </span>
              <div className="flex items-center gap-1 text-[18px] font-semibold text-[#353241]">
                <span>₹</span>
                <input
                  type="number"
                  value={videoRate}
                  onChange={(e) => setVideoRate(e.target.value)}
                  className="w-full bg-transparent focus:outline-none"
                />
              </div>
            </label>
            <label className="flex flex-col gap-1.5 rounded-[12px] border border-[#e2e0e6] p-4">
              <span className="text-[13px] font-medium text-[#5f5f69]">
                Brand · 30 min
              </span>
              <div className="flex items-center gap-1 text-[18px] font-semibold text-[#353241]">
                <span>₹</span>
                <input
                  type="number"
                  value={brandRate}
                  onChange={(e) => setBrandRate(e.target.value)}
                  className="w-full bg-transparent focus:outline-none"
                />
              </div>
            </label>
          </div>
          <div className="mt-5 flex justify-end">
            <Button variant="primary" size="sm" onClick={onSave}>
              Save pricing
            </Button>
          </div>
        </Card>
      ) : (
        /* Availability Body (3:6818) */
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          {/* Left: Weekly Hours Card */}
          <Card padding="lg">
            <div>
              <h2 className="text-[18px] font-semibold text-[#353241]">
                Weekly hours
              </h2>
              <p className="mt-1 text-[13px] leading-[19px] text-[#5f5f69]">
                Set your regular weekly call hours. Requests can only be placed
                inside these blocks.
              </p>
            </div>

            <div className="mt-6 divide-y divide-[#f0eeeb]">
              {draftHours.map((dayItem) => {
                const isAdding = addingForDay === dayItem.day;

                return (
                  <div
                    key={dayItem.day}
                    className="flex flex-wrap items-start justify-between gap-3 py-3.5"
                  >
                    {/* Checkbox + Day Name */}
                    <div className="flex w-[140px] items-center gap-3 pt-1">
                      <Checkbox
                        checked={dayItem.enabled}
                        onChange={(checked) =>
                          toggleDayEnabled(dayItem.day, checked)
                        }
                        label={
                          <span className="font-medium text-[#353241]">
                            {dayItem.day}
                          </span>
                        }
                      />
                    </div>

                    {/* Time Blocks + Inline Editor */}
                    <div className="flex min-w-[220px] flex-1 flex-col gap-2">
                      {!dayItem.enabled ? (
                        <p className="pt-1.5 text-[14px] text-[#6c6c77]">
                          Unavailable
                        </p>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-center gap-2">
                            {dayItem.blocks.map((block) => (
                              <span
                                key={block.id}
                                className="inline-flex h-[33px] items-center gap-2 rounded-[8px] border border-[#e2e0e6] bg-[#fafaf8] px-3 text-[13px] font-medium text-[#353241]"
                              >
                                <span>
                                  {block.start} – {block.end}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    removeBlock(dayItem.day, block.id)
                                  }
                                  aria-label={`Remove ${block.start} – ${block.end} on ${dayItem.day}`}
                                  className="text-[11px] text-[#6c6c77] hover:text-[#e5484d] cursor-pointer"
                                >
                                  ✕
                                </button>
                              </span>
                            ))}

                            <button
                              type="button"
                              onClick={() => {
                                setAddingForDay(dayItem.day);
                                setNewStart("7:00 PM");
                                setNewEnd("9:00 PM");
                              }}
                              aria-label={`Add hours on ${dayItem.day}`}
                              className="inline-flex size-[30px] items-center justify-center rounded-[8px] border border-[#e2e0e6] bg-white text-[16px] text-[#353241] hover:bg-[#fafaf8] cursor-pointer"
                            >
                              +
                            </button>
                          </div>

                          {/* C25 Inline Add Hours Row */}
                          {isAdding && (
                            <div className="flex flex-wrap items-center gap-2 rounded-[10px] border border-[#e2e0e6] bg-[#fafaf8] p-2">
                              <Select
                                aria-label="Start time"
                                value={newStart}
                                onChange={(e) => setNewStart(e.target.value)}
                                options={TIME_SLOTS.map((slot) => {
                                  const used = isSlotInUse(slot);
                                  return {
                                    value: slot,
                                    label: used ? `${slot} (In use)` : slot,
                                    disabled: used,
                                  };
                                })}
                              />
                              <span className="text-[#5f5f69]">–</span>
                              <Select
                                aria-label="End time"
                                value={newEnd}
                                onChange={(e) => setNewEnd(e.target.value)}
                                options={TIME_SLOTS.map((slot) => ({
                                  value: slot,
                                  label: slot,
                                  disabled: toMinutes(slot) <= toMinutes(newStart),
                                }))}
                              />
                              <button
                                type="button"
                                onClick={() => confirmAddBlock(dayItem.day)}
                                aria-label="Confirm time block"
                                className="inline-flex size-[28px] items-center justify-center rounded-[6px] bg-[#18171d] text-white hover:bg-[#2a2933] cursor-pointer"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={ASSETS.icons.checkInverse}
                                  alt=""
                                  className="size-3.5"
                                />
                              </button>
                              <button
                                type="button"
                                onClick={() => setAddingForDay(null)}
                                aria-label="Cancel adding time block"
                                className="inline-flex size-[28px] items-center justify-center rounded-[6px] border border-[#e2e0e6] bg-white text-[12px] text-[#5f5f69] hover:text-[#353241] cursor-pointer"
                              >
                                ✕
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {/* Copy Hours Popover (C26 / C26b) */}
                    <div className="pt-1.5">
                      <Popover
                        open={copyOpenDay === dayItem.day}
                        onClose={() => setCopyOpenDay(null)}
                        trigger={
                          <button
                            type="button"
                            onClick={() =>
                              setCopyOpenDay((prev) =>
                                prev === dayItem.day ? null : dayItem.day
                              )
                            }
                            className="text-[13px] font-medium text-[#5f5f69] hover:text-[#353241] cursor-pointer"
                          >
                            Copy
                          </button>
                        }
                      >
                        <CopyHoursPopover
                          sourceDay={dayItem}
                          allDays={draftHours}
                          onClose={() => setCopyOpenDay(null)}
                          onApply={(targets) => applyCopyHours(dayItem, targets)}
                        />
                      </Popover>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Approval Note (3:6689) */}
            <div className="mt-5 flex items-start gap-2.5 rounded-[10px] border border-[#f0eeeb] bg-[#fafaf8] px-3.5 py-3 text-[13px] leading-[19px] text-[#5f5f69]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ASSETS.icons.shield}
                alt=""
                className="mt-0.5 size-4 shrink-0"
              />
              <span>
                Every request needs your approval. Pending bookings expire
                automatically if unanswered within 48 hours.
              </span>
            </div>
          </Card>

          {/* Right Column: Time off, Booking rules, Barter */}
          <div className="flex flex-col gap-4">
            {/* Card / Unavailable days (3:6693) */}
            <Card padding="md">
              <h2 className="text-[16px] font-semibold text-[#353241]">
                Time off &amp; date overrides
              </h2>
              <p className="mt-1 text-[13px] leading-[18px] text-[#5f5f69]">
                Block days off or change hours for a specific date.
              </p>

              <div className="mt-4 flex flex-col gap-2.5">
                {bookings.overrides.map((ovr) => (
                  <div
                    key={ovr.id}
                    className="flex items-center justify-between gap-3 rounded-[10px] border border-[#f0eeeb] bg-[#fafaf8] px-3 py-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex w-[46px] flex-col items-center justify-center rounded-[6px] bg-white py-1 text-center border border-[#e2e0e6]">
                        <span className="text-[10px] font-semibold text-[#6c6c77]">
                          {ovr.monthLabel}
                        </span>
                        <span className="text-[13px] font-semibold text-[#353241]">
                          {ovr.daysLabel}
                        </span>
                      </div>
                      <div>
                        <p className="text-[13px] font-semibold text-[#353241]">
                          {ovr.title}
                        </p>
                        <p className="text-[12px] text-[#6c6c77]">
                          {ovr.subtitle}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveOverride(ovr.id)}
                      aria-label={`Remove ${ovr.title}`}
                      className="text-[13px] text-[#6c6c77] hover:text-[#e5484d] cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-4">
                <Button
                  variant="secondary"
                  size="sm"
                  fullWidth
                  onClick={() => setTimeOffModalOpen(true)}
                >
                  Add time off or override
                </Button>
              </div>
            </Card>

            {/* Card / Booking rules (3:6706) */}
            <Card padding="md">
              <h2 className="text-[16px] font-semibold text-[#353241]">
                Booking rules
              </h2>
              <p className="mt-1 text-[12px] text-[#5f5f69]">
                Recommended settings — most creators keep these defaults.
              </p>

              <div className="mt-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] text-[#353241]">
                    Break between calls
                  </span>
                  <Select
                    aria-label="Break between calls"
                    value={draftRules.breakBetweenCalls}
                    onChange={(e) =>
                      onChangeRules({
                        ...draftRules,
                        breakBetweenCalls: e.target.value,
                      })
                    }
                    options={BREAK_OPTIONS}
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] text-[#353241]">
                    Notice before a booking
                  </span>
                  <Select
                    aria-label="Notice before a booking"
                    value={draftRules.noticeBeforeBooking}
                    onChange={(e) =>
                      onChangeRules({
                        ...draftRules,
                        noticeBeforeBooking: e.target.value,
                      })
                    }
                    options={NOTICE_OPTIONS}
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] text-[#353241]">Book up to</span>
                  <Select
                    aria-label="Book up to"
                    value={draftRules.bookUpTo}
                    onChange={(e) =>
                      onChangeRules({
                        ...draftRules,
                        bookUpTo: e.target.value,
                      })
                    }
                    options={WINDOW_OPTIONS}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onChangeRules({
                    breakBetweenCalls: "15 min",
                    noticeBeforeBooking: "24 hours",
                    bookUpTo: "30 days ahead",
                  })
                }
                className={cn(
                  "mt-4 text-[12px] font-semibold text-[#592eff] hover:underline cursor-pointer"
                )}
              >
                Reset to recommended
              </button>
            </Card>

            {/* Card / Barter collaborations (3:6725) */}
            <Card padding="md">
              <h2 className="text-[16px] font-semibold text-[#353241]">
                Barter collaborations
              </h2>
              <p className="mt-1.5 text-[12px] leading-[18px] text-[#5f5f69]">
                Whether brands can offer you a product-exchange deal instead of
                a paid one — based on your Instagram follower count.
              </p>
              <div className="mt-3 flex items-center gap-2 text-[12px] font-medium text-[#353241]">
                <span className="size-2 shrink-0 rounded-full bg-[#339933]" />
                <span>Available to you — under 10,000 Instagram followers</span>
              </div>
              <p className="mt-2.5 text-[12px] leading-[17px] text-[#6c6c77]">
                AI never takes a barter call, even if your AI agent is on.
                You’ll handle those yourself.
              </p>
            </Card>
          </div>
        </div>
      )}

      {/* C27 Add Unavailable Days Modal */}
      <AddTimeOffModal
        open={timeOffModalOpen}
        existingOverrides={bookings.overrides}
        upcomingCalls={bookings.upcoming}
        onClose={() => setTimeOffModalOpen(false)}
        onAddOverride={onAddOverride}
      />
    </div>
  );
}

