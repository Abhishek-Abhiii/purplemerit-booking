"use client";

import React, { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { ASSETS } from "@/lib/assets";
import { cn } from "@/lib/cn";
import { authApi } from "@/services/api";
import {
  CreatorUser,
  WebsiteFontFamily,
  WebsiteThemeColor,
} from "@/types/auth";
import { Avatar, Button, Card } from "@/components/ui";

const COLOR_OPTIONS: Array<{
  id: WebsiteThemeColor;
  label: string;
  hex: string;
  softHex: string;
}> = [
  { id: "purple", label: "Purple", hex: "#592eff", softHex: "#ede8ff" },
  { id: "charcoal", label: "Charcoal", hex: "#18171d", softHex: "#ecebef" },
  { id: "orange", label: "Orange", hex: "#ea580c", softHex: "#ffedd5" },
  { id: "red", label: "Red", hex: "#e5484d", softHex: "#fde8e8" },
];

const FONT_OPTIONS: Array<{
  id: WebsiteFontFamily;
  label: string;
  fontVar: string;
}> = [
  { id: "Geist", label: "Geist", fontVar: "var(--font-geist), sans-serif" },
  {
    id: "Figtree",
    label: "Figtree",
    fontVar: "var(--font-figtree), sans-serif",
  },
  {
    id: "DM Sans",
    label: "DM Sans",
    fontVar: "var(--font-dm-sans), sans-serif",
  },
  {
    id: "Urbanist",
    label: "Urbanist",
    fontVar: "var(--font-urbanist), sans-serif",
  },
];

const HIGHLIGHTS = ["Yoga", "Recipes", "Studio", "Q&A", "Travel", "Tips"];

export interface WebsitePreviewClientProps {
  user: CreatorUser;
}

const emptySubscribe = () => () => {};

export function WebsitePreviewClient({ user }: WebsitePreviewClientProps) {
  const router = useRouter();
  const [selectedColor, setSelectedColor] = useState<WebsiteThemeColor>(
    user.websiteTheme?.color || "purple"
  );
  const [selectedFont, setSelectedFont] = useState<WebsiteFontFamily>(
    user.websiteTheme?.font || "Geist"
  );
  const [saving, setSaving] = useState(false);

  const cachedAvatarUrl = useSyncExternalStore(
    emptySubscribe,
    () => {
      try {
        return window.sessionStorage.getItem(`creators_avatar_${user.id}`);
      } catch {
        return null;
      }
    },
    () => null
  );
  const customAvatarUrl = user.avatarUrl || cachedAvatarUrl || undefined;

  const activeColor =
    COLOR_OPTIONS.find((c) => c.id === selectedColor) || COLOR_OPTIONS[0];
  const activeFont =
    FONT_OPTIONS.find((f) => f.id === selectedFont) || FONT_OPTIONS[0];

  const displayName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") || "Maya Chen";
  const handle = user.username || "aanya";

  const handleFinish = async (saveTheme: boolean) => {
    setSaving(true);
    try {
      await authApi.updateWebsite({
        color: saveTheme ? selectedColor : user.websiteTheme.color,
        font: saveTheme ? selectedFont : user.websiteTheme.font,
        completeOnboarding: true,
      });
      router.push("/bookings");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#fafaf8] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-[1320px]">
        {/* Header matching Figma 1:1910-1:1911 */}
        <header className="text-center">
          <h1 className="text-[28px] font-bold leading-[36px] text-[#353241] sm:text-[32px]">
            Here&apos;s your website
          </h1>
          <p className="mt-1.5 text-[15px] text-[#5f5f69] sm:text-[16px]">
            Preview and customize the look — you can always change this later.
          </p>
        </header>

        {/* Two-column workspace */}
        <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_440px]">
          {/* Left: Live Browser Chrome Preview (1:1912) */}
          <div className="overflow-hidden rounded-[16px] border border-[#e2e0e6] bg-white shadow-[0px_8px_28px_rgba(0,0,0,0.08)]">
            {/* Chrome Bar */}
            <div className="flex h-[44px] items-center gap-3 border-b border-[#e2e0e6] bg-[#fafaf8] px-4">
              <div className="flex items-center gap-2">
                <span className="size-[8px] rounded-full bg-[#e5484d]" />
                <span className="size-[8px] rounded-full bg-[#f59e0b]" />
                <span className="size-[8px] rounded-full bg-[#339933]" />
              </div>
              <div className="rounded-[6px] border border-[#e2e0e6] bg-white px-3 py-1 text-[12px] text-[#5f5f69]">
                creators.app/{handle}
              </div>
            </div>

            {/* Simulated Creator Website Content */}
            <div
              style={{ fontFamily: activeFont.fontVar }}
              className="max-h-[700px] overflow-y-auto bg-white"
            >
              {/* Sticky Mini Header */}
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#f0eeeb] bg-white/95 px-6 py-3 backdrop-blur-xs">
                <div className="flex items-center gap-6 text-[12px] font-medium">
                  <span
                    style={{ borderColor: activeColor.hex }}
                    className="border-b-2 pb-1 text-[#353241]"
                  >
                    Home
                  </span>
                  <span className="pb-1 text-[#6c6c77]">Exclusive</span>
                </div>
                <div className="flex items-center gap-3 text-[12px]">
                  <span className="font-medium text-[#5f5f69]">Log In</span>
                  <span
                    style={{ backgroundColor: activeColor.hex }}
                    className="rounded-[6px] px-3 py-1.5 font-semibold text-white"
                  >
                    Join
                  </span>
                </div>
              </div>

              {/* 3-Column Creator Home Preview */}
              <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-[210px_minmax(0,1fr)_185px]">
                {/* Column 1: Profile + Highlights */}
                <div className="flex flex-col gap-4">
                  <div className="overflow-hidden rounded-[12px] border border-[#f0eeeb] bg-[#fafaf8]">
                    <div
                      style={{
                        background: `linear-gradient(135deg, ${activeColor.softHex}, ${activeColor.hex}22)`,
                      }}
                      className="h-[140px] w-full"
                    />
                    <div className="-mt-8 flex flex-col items-center px-3 pb-4 text-center">
                      <div className="rounded-full border-2 border-white shadow-xs">
                        <Avatar
                          src={customAvatarUrl || ASSETS.images.avatar1}
                          name={displayName}
                          size="lg"
                        />
                      </div>
                      <p className="mt-2 text-[14px] font-semibold text-[#353241]">
                        {displayName}
                      </p>
                      <p className="mt-1 text-[11px] leading-[15px] text-[#5f5f69]">
                        {user.bio}
                      </p>
                      <div className="mt-3 grid w-full grid-cols-2 gap-1.5 text-[11px] font-semibold">
                        <span
                          style={{ backgroundColor: activeColor.hex }}
                          className="rounded-[6px] py-1.5 text-center text-white"
                        >
                          Subscribe
                        </span>
                        <span className="rounded-[6px] border border-[#e2e0e6] bg-[#fafaf8] py-1.5 text-center text-[#353241]">
                          Connect ▾
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-[12px] font-semibold text-[#353241]">
                      Highlights
                    </p>
                    <div className="mt-2 grid grid-cols-6 gap-1.5 md:grid-cols-3">
                      {HIGHLIGHTS.map((item) => (
                        <div
                          key={item}
                          className="flex flex-col items-center gap-1"
                        >
                          <div
                            style={{ backgroundColor: activeColor.softHex }}
                            className="size-8 rounded-full border border-[#e2e0e6]"
                          />
                          <span className="text-[10px] text-[#5f5f69]">
                            {item}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Column 2: Posts Feed */}
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <span
                      style={{ backgroundColor: activeColor.hex }}
                      className="rounded-full px-2.5 py-1 font-medium text-white"
                    >
                      All
                    </span>
                    <span className="rounded-full bg-[#f1f0ec] px-2.5 py-1 text-[#5f5f69]">
                      Members Only
                    </span>
                    <span className="rounded-full bg-[#f1f0ec] px-2.5 py-1 text-[#5f5f69]">
                      Public
                    </span>
                  </div>

                  <p className="text-[11px] font-semibold text-[#5f5f69]">
                    Recent
                  </p>

                  {/* Multi-image post */}
                  <div className="rounded-[12px] border border-[#f0eeeb] p-3">
                    <div className="flex items-center gap-2 text-[10px] text-[#6c6c77]">
                      <span className="font-medium text-[#353241]">Pinned</span>
                      <span>·</span>
                      <span>1h ago</span>
                    </div>
                    <div className="mt-2 grid h-[135px] grid-cols-3 gap-1.5">
                      <div className="col-span-2 rounded-[8px] bg-[#ecebef]" />
                      <div className="grid grid-rows-2 gap-1.5">
                        <div className="rounded-[8px] bg-[#e5deeb]" />
                        <div className="flex items-center justify-center rounded-[8px] bg-[#353241]/80 text-[12px] font-semibold text-white">
                          +3
                        </div>
                      </div>
                    </div>
                    <p className="mt-2 text-[12px] text-[#353241]">
                      Behind the scenes prepping for next month&apos;s workshop
                    </p>
                  </div>

                  {/* Audio Note post */}
                  <div className="rounded-[12px] border border-[#f0eeeb] p-3">
                    <span className="text-[10px] text-[#6c6c77]">4d ago</span>
                    <div className="mt-2 flex items-center gap-2.5 rounded-[8px] bg-[#fafaf8] px-3 py-2">
                      <span
                        style={{ backgroundColor: activeColor.hex }}
                        className="flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] text-white"
                      >
                        ▶
                      </span>
                      <div className="flex flex-1 items-center gap-[2px]">
                        {[6, 12, 16, 14, 8, 9, 15, 16, 11, 6, 13, 16, 10, 8].map(
                          (h, idx) => (
                            <span
                              key={idx}
                              style={{
                                height: `${h}px`,
                                backgroundColor:
                                  idx < 5 ? activeColor.hex : "#d6d4dc",
                              }}
                              className="w-[2px] rounded-full"
                            />
                          )
                        )}
                      </div>
                      <span className="text-[10px] text-[#6c6c77]">1:12</span>
                    </div>
                    <p className="mt-2 text-[12px] text-[#353241]">
                      Voice note: staying consistent when motivation dips
                    </p>
                  </div>
                </div>

                {/* Column 3: Announcement + Subscriptions */}
                <div className="flex flex-col gap-4">
                  <div
                    style={{ backgroundColor: activeColor.hex }}
                    className="relative overflow-hidden rounded-[12px] p-3.5 text-white"
                  >
                    <span className="inline-block rounded-full bg-white/20 px-2 py-0.5 text-[9px] font-semibold tracking-wide">
                      UPCOMING EVENT
                    </span>
                    <p className="mt-4 text-[12px] font-semibold leading-[16px]">
                      Live Q&amp;A: Building a Slow Morning Routine
                    </p>
                    <p className="mt-1 text-[10px] text-white/80">
                      Sun, Aug 24 · 7:00 PM
                    </p>
                    <span className="mt-3 inline-block rounded-[6px] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#18171d]">
                      Set Reminder
                    </span>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-semibold text-[#353241]">
                        Subscriptions
                      </span>
                      <span className="text-[10px] text-[#6c6c77]">
                        View all ›
                      </span>
                    </div>

                    <div className="rounded-[10px] border border-[#e2e0e6] p-3">
                      <p className="text-[11px] font-semibold text-[#353241]">
                        Community
                      </p>
                      <p className="mt-0.5 text-[15px] font-bold text-[#353241]">
                        ₹199
                        <span className="text-[10px] font-normal text-[#6c6c77]">
                          /mo
                        </span>
                      </p>
                      <p className="mt-1 text-[10px] text-[#5f5f69]">
                        Community posts &amp; Lives
                      </p>
                      <span
                        style={{ backgroundColor: activeColor.hex }}
                        className="mt-2.5 block rounded-[6px] py-1.5 text-center text-[11px] font-semibold text-white"
                      >
                        Join
                      </span>
                    </div>

                    <div className="rounded-[10px] border border-[#e2e0e6] p-3">
                      <p className="text-[11px] font-semibold text-[#353241]">
                        Inner Circle
                      </p>
                      <p className="mt-0.5 text-[15px] font-bold text-[#353241]">
                        ₹599
                        <span className="text-[10px] font-normal text-[#6c6c77]">
                          /mo
                        </span>
                      </p>
                      <p className="mt-1 text-[10px] text-[#5f5f69]">
                        Everything + 1:1 access
                      </p>
                      <span
                        style={{ backgroundColor: activeColor.hex }}
                        className="mt-2.5 block rounded-[6px] py-1.5 text-center text-[11px] font-semibold text-white"
                      >
                        Join
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f0eeeb] px-6 py-4 text-[11px] text-[#6c6c77]">
                <span>© 2026 {displayName} · creators.app/{handle}</span>
                <span>2.4K Subscribers</span>
              </div>
            </div>
          </div>

          {/* Right: Customize Panel + Features + CTAs (1:2457, 1:2495, 1:2492) */}
          <div className="flex flex-col gap-5">
            <Card padding="lg" shadow="sm">
              <h2 className="text-[20px] font-semibold text-[#353241]">
                Make it yours
              </h2>
              <p className="mt-1 text-[14px] text-[#5f5f69]">
                Pick a look for your site. You can change this anytime.
              </p>

              {/* Color Swatches */}
              <div className="mt-6">
                <p className="text-[14px] font-semibold text-[#353241]">
                  Color
                </p>
                <div className="mt-3 flex items-center gap-4">
                  {COLOR_OPTIONS.map((color) => {
                    const active = color.id === selectedColor;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => setSelectedColor(color.id)}
                        aria-pressed={active}
                        className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      >
                        <span
                          style={{ backgroundColor: color.hex }}
                          className={cn(
                            "flex size-[48px] items-center justify-center rounded-full transition-all",
                            active
                              ? "ring-2 ring-offset-2 ring-[#18171d]"
                              : "group-hover:scale-105"
                          )}
                        >
                          {active && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={ASSETS.icons.checkInverse}
                              alt=""
                              className="size-4"
                            />
                          )}
                        </span>
                        <span
                          className={cn(
                            "text-[12px]",
                            active
                              ? "font-semibold text-[#353241]"
                              : "text-[#5f5f69]"
                          )}
                        >
                          {color.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Font Selector */}
              <div className="mt-6">
                <p className="text-[14px] font-semibold text-[#353241]">Font</p>
                <div className="mt-3 flex flex-col gap-2.5">
                  {FONT_OPTIONS.map((font) => {
                    const active = font.id === selectedFont;
                    return (
                      <button
                        key={font.id}
                        type="button"
                        onClick={() => setSelectedFont(font.id)}
                        aria-pressed={active}
                        style={{ fontFamily: font.fontVar }}
                        className={cn(
                          "flex h-[46px] w-full items-center justify-between rounded-[10px] border px-4 text-left transition-colors cursor-pointer",
                          active
                            ? "border-[#18171d] bg-[#fafaf8]"
                            : "border-[#e2e0e6] bg-white hover:border-[#c0bebc]"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-[18px] font-semibold text-[#353241]">
                            Aa
                          </span>
                          <span className="text-[14px] font-medium text-[#353241]">
                            {font.label}
                          </span>
                        </div>
                        {active && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={ASSETS.icons.check}
                            alt=""
                            className="size-4"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </Card>

            {/* Value Props Card (1:2495) */}
            <Card padding="lg" shadow="none">
              <ul className="flex flex-col gap-5 text-[14px] text-[#353241]">
                <li className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ASSETS.icons.images}
                    alt=""
                    className="size-[19px] shrink-0"
                  />
                  <span>Post exclusive content for your subscribers</span>
                </li>
                <li className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ASSETS.icons.wallet}
                    alt=""
                    className="size-[19px] shrink-0"
                  />
                  <span>Sell memberships &amp; one-off unlocks</span>
                </li>
                <li className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ASSETS.icons.linkSimple}
                    alt=""
                    className="size-[19px] shrink-0"
                  />
                  <span>Replace every other bio link with this one</span>
                </li>
              </ul>
            </Card>

            {/* Primary & Secondary CTAs (1:2492) */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1.25fr_1fr]">
              <Button
                size="lg"
                variant="accent"
                loading={saving}
                onClick={() => handleFinish(true)}
                className="h-[56px]"
              >
                Continue to Dashboard
              </Button>
              <Button
                size="lg"
                variant="secondary"
                disabled={saving}
                onClick={() => handleFinish(false)}
                className="h-[56px]"
              >
                Customize later
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

