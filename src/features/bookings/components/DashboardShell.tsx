"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ASSETS } from "@/lib/assets";
import { cn } from "@/lib/cn";
import { authApi } from "@/services/api";
import { CreatorUser } from "@/types/auth";
import { Avatar, Popover } from "@/components/ui";

export type DashboardNavSection =
  | "home"
  | "bookings"
  | "messages"
  | "analytics"
  | "brands"
  | "dm"
  | "posts"
  | "wallet"
  | "learn";

export interface DashboardShellProps {
  user: CreatorUser;
  activeNav?: DashboardNavSection;
  onSelectNav?: (nav: DashboardNavSection) => void;
  showFloatingBookingLink?: boolean;
  onOpenBookingPreview?: () => void;
  children: React.ReactNode;
}

interface NavGroup {
  heading: string;
  items: Array<{
    id: DashboardNavSection;
    label: string;
    icon: string;
    badge?: number;
  }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    heading: "OVERVIEW",
    items: [
      { id: "home", label: "Home", icon: ASSETS.icons.house },
      { id: "bookings", label: "Bookings", icon: ASSETS.icons.calendar },
      {
        id: "messages",
        label: "Messages",
        icon: ASSETS.icons.chatCircleDots,
      },
      { id: "analytics", label: "Analytics", icon: ASSETS.icons.chartBar },
    ],
  },
  {
    heading: "MAIN",
    items: [
      {
        id: "brands",
        label: "Brands & Work",
        icon: ASSETS.icons.handshake,
        badge: 3,
      },
      {
        id: "dm",
        label: "DM Automation",
        icon: ASSETS.icons.lightning,
      },
      {
        id: "posts",
        label: "Scheduling Posts",
        icon: ASSETS.icons.images,
      },
    ],
  },
  {
    heading: "MORE",
    items: [
      {
        id: "wallet",
        label: "Wallet & Earnings",
        icon: ASSETS.icons.wallet,
      },
      {
        id: "learn",
        label: "Learn & Earn",
        icon: ASSETS.icons.bookOpen,
      },
    ],
  },
];

export function DashboardShell({
  user,
  activeNav = "bookings",
  onSelectNav,
  showFloatingBookingLink = true,
  onOpenBookingPreview,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const displayName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") || "Karina Dang";
  const handle = user.username || "aanya";
  const contactLabel = user.email || user.phone || "karinadang.design@gmail.com";
  const bookingUrl = `creator.link/${handle}`;

  const handleCopyBookingLink = async () => {
    try {
      await navigator.clipboard.writeText(`https://${bookingUrl}`);
    } catch {
      // Ignore clipboard errors in non-HTTPS environments
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleSignOut = async () => {
    await authApi.logout();
    router.push("/auth");
    router.refresh();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#f5f6f9] px-[20px] py-[24px]">
      <div className="flex flex-col gap-[20px]">
        {/* Brand Row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-[8px]">
            <div className="size-[24px] rounded-[6px] bg-[#18171d]" />
            <span className="text-[16px] font-semibold leading-[24px] text-[#353241]">
              Creators.app
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden rounded-[6px] p-1 text-[#5f5f69] hover:bg-white cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* YOUR WEBSITE Pill */}
        <div className="flex flex-col gap-[8px]">
          <p className="text-[12px] leading-[16px] tracking-wide text-[#6c6c77]">
            YOUR WEBSITE
          </p>
          <button
            type="button"
            onClick={() => router.push("/onboarding/website")}
            className="flex h-[56px] w-full items-center justify-between rounded-[12px] border border-[#e2e0e6] bg-white px-[12px] text-left hover:border-[#c0bebc] transition-colors cursor-pointer"
          >
            <div className="flex min-w-0 items-center gap-[10px]">
              <Avatar name={displayName} size="sm" tone="dark" />
              <span className="truncate font-manrope text-[13px] font-medium text-[#353241]">
                creators.app/{handle}
              </span>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ASSETS.icons.caretDown}
              alt=""
              className="size-[16px] shrink-0"
            />
          </button>
        </div>

        {/* Nav Groups */}
        <nav aria-label="Dashboard navigation" className="flex flex-col gap-[20px]">
          {NAV_GROUPS.map((group) => (
            <div key={group.heading} className="flex flex-col gap-[2px]">
              <p className="px-[10px] pb-[6px] pt-[4px] text-[12px] leading-[16px] text-[#6c6c77]">
                {group.heading}
              </p>
              {group.items.map((item) => {
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectNav?.(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-[8px] px-[10px] py-[9px] text-left text-[15px] leading-[22px] transition-colors cursor-pointer",
                      isActive
                        ? "border border-[#e2e0e6] bg-white font-medium text-[#353241] shadow-2xs"
                        : "border border-transparent text-[#353241] hover:bg-white/60"
                    )}
                  >
                    <span className="flex items-center gap-[10px]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.icon}
                        alt=""
                        className="size-[16px] shrink-0"
                      />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="inline-flex size-[18px] items-center justify-center rounded-[9px] bg-[#e5484d] text-[11px] font-medium text-white">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Account Block */}
      <div className="pt-4">
        <Popover
          open={accountMenuOpen}
          onClose={() => setAccountMenuOpen(false)}
          align="left"
          className="bottom-full top-auto mb-2 w-[224px] p-2"
          trigger={
            <button
              type="button"
              onClick={() => setAccountMenuOpen((o) => !o)}
              className="flex w-[224px] items-center justify-between gap-2 rounded-[10px] px-[10px] py-[10px] text-left hover:bg-white transition-colors cursor-pointer"
            >
              <div className="flex min-w-0 items-center gap-[10px]">
                <Avatar
                  src={user.avatarUrl || ASSETS.images.avatar1}
                  name={displayName}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium leading-[20px] text-[#353241]">
                    {displayName}
                  </p>
                  <p className="truncate text-[12px] leading-[16px] text-[#6c6c77]">
                    {contactLabel}
                  </p>
                </div>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ASSETS.icons.caretDown}
                alt=""
                className="size-[14px] shrink-0 opacity-70"
              />
            </button>
          }
        >
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen(false);
                router.push("/onboarding/profile");
              }}
              className="w-full rounded-[6px] px-3 py-2 text-left text-[13px] text-[#353241] hover:bg-[#f1f0ec] cursor-pointer"
            >
              Edit profile
            </button>
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen(false);
                router.push("/onboarding/website");
              }}
              className="w-full rounded-[6px] px-3 py-2 text-left text-[13px] text-[#353241] hover:bg-[#f1f0ec] cursor-pointer"
            >
              Customize website
            </button>
            <div className="my-1 h-px bg-[#f0eeeb]" />
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full rounded-[6px] px-3 py-2 text-left text-[13px] font-medium text-[#e5484d] hover:bg-[#fff5f5] cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </Popover>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-white text-[#353241]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[266px] shrink-0 border-r border-[#e2e0e6] bg-[#f5f6f9] lg:block lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/35"
          />
          <aside className="relative z-10 h-full w-[266px] border-r border-[#e2e0e6] bg-[#f5f6f9] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <div className="flex items-center justify-between border-b border-[#e2e0e6] bg-[#f5f6f9] px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex items-center gap-2 rounded-[8px] border border-[#e2e0e6] bg-white px-3 py-1.5 text-[13px] font-medium text-[#353241] cursor-pointer"
          >
            <span>☰</span>
            <span>Creators.app</span>
          </button>
          <Avatar
            src={user.avatarUrl || ASSETS.images.avatar1}
            name={displayName}
            size="sm"
          />
        </div>

        <main className="mx-auto w-full max-w-[1180px] flex-1 px-4 py-6 sm:px-8 sm:py-8 lg:px-[40px]">
          {children}
        </main>
      </div>

      {/* Floating Booking Link Pill (Figma 3:6732) */}
      {showFloatingBookingLink && (
        <div className="fixed right-5 bottom-5 z-30 hidden items-center gap-3 rounded-[12px] border border-[#e2e0e6] bg-white px-4 py-2.5 shadow-[0px_4px_12px_rgba(0,0,0,0.08)] sm:flex">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ASSETS.icons.globe} alt="" className="size-4 shrink-0" />
          <div className="leading-tight">
            <p className="text-[11px] text-[#6c6c77]">Your booking page</p>
            <p className="text-[13px] font-medium text-[#353241]">
              {bookingUrl}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyBookingLink}
            className="rounded-[8px] border border-[#e2e0e6] bg-[#fafaf8] px-3 py-1.5 text-[13px] font-medium text-[#353241] hover:bg-[#f1f0ec] cursor-pointer"
          >
            {copiedLink ? "Copied" : "Copy"}
          </button>
          <button
            type="button"
            onClick={() => {
              if (onOpenBookingPreview) {
                onOpenBookingPreview();
              } else {
                router.push("/onboarding/website");
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#18171d] px-3 py-1.5 text-[13px] font-medium text-white hover:bg-[#2a2933] cursor-pointer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ASSETS.icons.arrowUpRight}
              alt=""
              className="size-3.5 invert"
            />
            <span>Open</span>
          </button>
        </div>
      )}
    </div>
  );
}

