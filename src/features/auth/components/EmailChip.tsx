"use client";

import React from "react";
import { ASSETS } from "@/lib/assets";

export interface EmailChipProps {
  value: string;
  onBack: () => void;
  onEdit: () => void;
}

export function EmailChip({ value, onBack, onEdit }: EmailChipProps) {
  return (
    <div className="flex w-full flex-col gap-[24px]">
      <button
        type="button"
        onClick={onBack}
        aria-label="Go back"
        className="inline-flex size-8 items-center justify-center rounded-[8px] hover:bg-[#f1f0ec] transition-colors cursor-pointer self-start -ml-1.5"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ASSETS.icons.arrowLeft} alt="" className="size-[16px]" />
      </button>

      <div className="flex h-[56px] w-full items-center justify-between gap-3 rounded-[8px] bg-[#f1f0ec] px-[16px]">
        <span className="truncate text-[16px] leading-[24px] text-[#353241]">
          {value}
        </span>
        <button
          type="button"
          onClick={onEdit}
          className="shrink-0 text-[16px] font-semibold leading-[24px] text-[#18171d] hover:underline cursor-pointer"
        >
          Edit
        </button>
      </div>
    </div>
  );
}

