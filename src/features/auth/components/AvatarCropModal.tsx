"use client";

import React, { useState } from "react";
import { ASSETS } from "@/lib/assets";
import { Button, Modal } from "@/components/ui";

export interface AvatarCropModalProps {
  open: boolean;
  previewSrc: string | null;
  onClose: () => void;
  onConfirm: (croppedDataUrl: string) => void;
}

export function AvatarCropModal({
  open,
  previewSrc,
  onClose,
  onConfirm,
}: AvatarCropModalProps) {
  const [zoom, setZoom] = useState(1);
  const [uploadFailed, setUploadFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!previewSrc) return;
    setSaving(true);
    setUploadFailed(false);
    try {
      // Produce a clean 256x256 cropped data URL via canvas
      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Image load failed"));
        img.src = previewSrc;
      });

      const canvas = document.createElement("canvas");
      const size = 256;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      const minDim = Math.min(img.width, img.height);
      const cropSize = minDim / zoom;
      const sx = (img.width - cropSize) / 2;
      const sy = (img.height - cropSize) / 2;
      ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, size, size);
      onConfirm(canvas.toDataURL("image/png"));
    } catch {
      setUploadFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Crop photo"
      subtitle="Adjust your profile photo before saving."
      maxWidthClassName="max-w-[420px]"
    >
      <div className="flex flex-col items-center gap-5">
        <div className="relative size-[220px] overflow-hidden rounded-[16px] border border-[#e2e0e6] bg-[#18171d] flex items-center justify-center">
          {previewSrc && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewSrc}
              alt="Crop preview"
              style={{ transform: `scale(${zoom})` }}
              className="size-full object-cover transition-transform duration-150"
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-full border-2 border-white/90 shadow-[0_0_0_999px_rgba(0,0,0,0.45)]"
          />
        </div>

        <div className="flex w-full items-center gap-3">
          <span className="text-[12px] font-medium text-[#5f5f69]">Zoom</span>
          <input
            type="range"
            min={1}
            max={2.4}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Zoom level"
            className="w-full accent-[#592eff] cursor-pointer"
          />
          <span className="w-10 text-right text-[12px] text-[#5f5f69]">
            {zoom.toFixed(1)}x
          </span>
        </div>

        {uploadFailed && (
          <div
            role="alert"
            className="flex w-full items-center gap-2 rounded-[8px] border border-[#e5484d] bg-[#fffafa] px-3 py-2 text-[12px] text-[#9c2226]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ASSETS.icons.errorWarning} alt="" className="size-4 shrink-0" />
            <span>Upload failed. Please try again or pick another photo.</span>
          </div>
        )}

        <div className="flex w-full items-center justify-end gap-2.5 pt-1">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" loading={saving} onClick={handleSave}>
            Save photo
          </Button>
        </div>
      </div>
    </Modal>
  );
}

