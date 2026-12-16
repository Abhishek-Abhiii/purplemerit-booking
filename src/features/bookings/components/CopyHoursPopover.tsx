"use client";

import React, { useMemo, useState } from "react";
import { DayAvailability, DayOfWeek } from "@/types/booking";
import { Button, Checkbox } from "@/components/ui";

export interface CopyHoursPopoverProps {
  sourceDay: DayAvailability;
  allDays: DayAvailability[];
  onClose: () => void;
  onApply: (targetDays: DayOfWeek[]) => void;
}

function blocksMatch(a: DayAvailability, b: DayAvailability): boolean {
  if (!a.enabled || !b.enabled) return false;
  if (a.blocks.length !== b.blocks.length) return false;
  return a.blocks.every(
    (blk, idx) =>
      blk.start === b.blocks[idx]?.start && blk.end === b.blocks[idx]?.end
  );
}

export function CopyHoursPopover({
  sourceDay,
  allDays,
  onClose,
  onApply,
}: CopyHoursPopoverProps) {
  const otherDays = useMemo(
    () => allDays.filter((d) => d.day !== sourceDay.day),
    [allDays, sourceDay.day]
  );

  const matchingDays = useMemo(
    () => otherDays.filter((d) => blocksMatch(sourceDay, d)),
    [otherDays, sourceDay]
  );

  const [selected, setSelected] = useState<DayOfWeek[]>(() =>
    otherDays
      .filter((d) => !blocksMatch(sourceDay, d) && d.enabled)
      .map((d) => d.day)
  );

  const toggleDay = (day: DayOfWeek, checked: boolean) => {
    setSelected((prev) =>
      checked ? [...prev, day] : prev.filter((d) => d !== day)
    );
  };

  const hoursSummary =
    sourceDay.blocks.length > 0
      ? sourceDay.blocks.map((b) => `${b.start} – ${b.end}`).join(", ")
      : "Unavailable";

  return (
    <div className="flex w-[264px] flex-col gap-3">
      <div>
        <h3 className="text-[14px] font-semibold text-[#353241]">
          Copy {sourceDay.day}’s hours to
        </h3>
        <p className="mt-0.5 text-[12px] text-[#5f5f69]">{hoursSummary}</p>
      </div>

      {matchingDays.length > 0 && (
        <div className="rounded-[8px] bg-[#f5f6f9] px-2.5 py-2 text-[12px] leading-[16px] text-[#5f5f69]">
          {matchingDays.map((d) => d.day.slice(0, 3)).join(", ")} already{" "}
          {matchingDays.length === 1 ? "has" : "have"} these hours
        </div>
      )}

      <div className="flex flex-col gap-2">
        {otherDays.map((dayItem) => {
          const isSame = blocksMatch(sourceDay, dayItem);
          const turnsItOn = !dayItem.enabled && sourceDay.enabled;

          return (
            <div
              key={dayItem.day}
              className="flex items-center justify-between gap-2"
            >
              <Checkbox
                size="sm"
                checked={selected.includes(dayItem.day)}
                onChange={(checked) => toggleDay(dayItem.day, checked)}
                label={dayItem.day}
              />
              {isSame && (
                <span className="text-[11px] text-[#6c6c77]">Same hours</span>
              )}
              {!isSame && turnsItOn && (
                <span className="text-[11px] font-medium text-[#592eff]">
                  Turns it on
                </span>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-[11px] text-[#6c6c77]">
        Replaces the hours on the days you pick.
      </p>

      <div className="flex items-center justify-end gap-2 pt-1">
        <Button variant="secondary" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          size="sm"
          disabled={selected.length === 0}
          onClick={() => onApply(selected)}
        >
          {selected.length === 1
            ? `Copy to ${selected[0]}`
            : `Copy to ${selected.length} days`}
        </Button>
      </div>
    </div>
  );
}

