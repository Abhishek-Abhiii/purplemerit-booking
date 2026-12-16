"use client";

import React from "react";
import { Button, Modal } from "@/components/ui";

export interface UnsavedChangesModalProps {
  open: boolean;
  saving?: boolean;
  onDiscard: () => void;
  onSaveAndLeave: () => void;
  onStay: () => void;
}

export function UnsavedChangesModal({
  open,
  saving = false,
  onDiscard,
  onSaveAndLeave,
  onStay,
}: UnsavedChangesModalProps) {
  return (
    <Modal
      open={open}
      onClose={onStay}
      title="Save changes to availability?"
      hideCloseButton
      maxWidthClassName="max-w-[440px]"
    >
      <div className="flex flex-col gap-5">
        <p className="text-[14px] leading-[21px] text-[#5f5f69]">
          You changed your weekly hours or booking rules. Save them before
          leaving so your booking page stays up to date.
        </p>

        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="secondary" disabled={saving} onClick={onDiscard}>
            Discard
          </Button>
          <Button variant="primary" loading={saving} onClick={onSaveAndLeave}>
            Save availability
          </Button>
        </div>

        <button
          type="button"
          onClick={onStay}
          className="text-center text-[13px] font-medium text-[#5f5f69] hover:text-[#353241] cursor-pointer"
        >
          Stay on Availability
        </button>
      </div>
    </Modal>
  );
}

