"use client";

import React from "react";
import { ASSETS } from "@/lib/assets";
import { Button } from "@/components/ui";

export interface BookingsOnboardingHeroProps {
  completedSteps: number;
  onStartSetup: () => void;
  onSkipToCalls: () => void;
  onCopyBookingLink: () => void;
}

export function BookingsOnboardingHero({
  completedSteps,
  onStartSetup,
  onSkipToCalls,
  onCopyBookingLink,
}: BookingsOnboardingHeroProps) {
  const progressPercent = Math.min(100, Math.round((completedSteps / 3) * 100));

  return (
    <div className="flex flex-col gap-6">
      {/* Header matching Figma 3:6451 */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-[36px] text-[#353241]">
            Bookings
          </h1>
          <p className="mt-1 text-[14px] text-[#5f5f69]">
            Get booked for 1:1 calls by fans and brands.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={onSkipToCalls}>
          Preview active Calls hub →
        </Button>
      </div>

      {/* Intro Hero Card matching Figma 3:6455 */}
      <div className="relative overflow-hidden rounded-[16px] border border-[#e2e0e6] bg-white p-6 sm:p-10 lg:px-[56px] lg:py-[54px]">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex flex-col items-start gap-4">
            <p className="text-[12px] font-semibold tracking-[1px] text-[#592eff] uppercase">
              BOOKINGS · 1:1 CALLS
            </p>
            <h2 className="max-w-[500px] text-[28px] font-bold leading-[1.2] text-[#353241] sm:text-[36px]">
              Get paid for your time,
              <br />
              and let brands connect easily
            </h2>
            <p className="max-w-[520px] text-[15px] leading-[24px] text-[#5f5f69]">
              Fans book paid video or voice calls with you, and brands can
              request campaign alignment calls in your open hours.
            </p>

            <div className="pt-2">
              <Button
                variant="primary"
                size="lg"
                onClick={onStartSetup}
                rightIcon={
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={ASSETS.icons.arrowUpRight}
                    alt=""
                    className="size-4 invert"
                  />
                }
              >
                Set up bookings
              </Button>
            </div>

            <p className="text-[13px] text-[#6c6c77]">
              Takes about 3 minutes. Nothing goes live until you publish.
            </p>
          </div>

          {/* Right Concentric Visual & Floating Preview Card (3:6465) */}
          <div className="relative flex h-[280px] items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute size-[300px] rounded-full border border-[#e7defd] bg-[#faf8ff]"
            />
            <div
              aria-hidden="true"
              className="absolute size-[200px] rounded-full border border-[#e1d7fd] bg-[#f4effe]"
            />

            {/* Preview / New request */}
            <div className="relative z-10 w-[275px] rounded-[14px] border border-[#e2e0e6] bg-white p-4 shadow-[0px_8px_24px_rgba(0,0,0,0.08)]">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex size-7 items-center justify-center rounded-full bg-[#e5deeb] text-[12px] font-semibold text-[#613584]">
                    P
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-[#353241]">
                      Priya Sharma
                    </p>
                    <p className="text-[11px] text-[#6c6c77]">
                      Video · 30 min · Thu 4:00 PM
                    </p>
                  </div>
                </div>
                <span className="text-[13px] font-semibold text-[#353241]">
                  ₹1,500
                </span>
              </div>
              <div className="mt-3.5 grid grid-cols-2 gap-2">
                <span className="rounded-[8px] border border-[#e2e0e6] bg-[#fafaf8] py-1.5 text-center text-[12px] font-semibold text-[#353241]">
                  Decline
                </span>
                <span className="rounded-[8px] bg-[#18171d] py-1.5 text-center text-[12px] font-semibold text-white">
                  Accept
                </span>
              </div>
            </div>

            {/* Brand Collab Pill */}
            <div className="absolute right-2 bottom-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#e2e0e6] bg-white px-3 py-1.5 text-[12px] font-medium text-[#353241] shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ASSETS.icons.handshake} alt="" className="size-3.5" />
              <span>Nike wants a collab call</span>
            </div>
          </div>
        </div>
      </div>

      {/* Get Started 3-Step Checklist (3:6485) */}
      <div className="overflow-hidden rounded-[16px] border border-[#e2e0e6] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f0eeeb] px-7 py-4">
          <p className="text-[12px] font-semibold tracking-[0.8px] text-[#5f5f69] uppercase">
            GET STARTED · 3 STEPS
          </p>
          <div className="flex items-center gap-3">
            <div className="h-[4px] w-[72px] overflow-hidden rounded-full bg-[#e2e0e6]">
              <div
                style={{ width: `${progressPercent}%` }}
                className="h-full bg-[#592eff] transition-all"
              />
            </div>
            <span className="text-[12px] text-[#5f5f69]">
              {completedSteps} of 3 done
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#f0eeeb] md:grid-cols-3 md:divide-x md:divide-y-0">
          {/* Step 1 */}
          <div className="flex flex-col justify-between gap-4 p-7">
            <div>
              <div className="flex size-[30px] items-center justify-center rounded-full bg-[#f1f0ec] text-[13px] font-semibold text-[#353241]">
                1
              </div>
              <h3 className="mt-3 text-[16px] font-semibold text-[#353241]">
                Set your hours
              </h3>
              <p className="mt-1.5 text-[14px] leading-[20px] text-[#5f5f69]">
                Pick the days and times people can book video or voice calls.
              </p>
            </div>
            <div>
              <Button
                variant="primary"
                size="sm"
                onClick={onStartSetup}
                leftIcon={
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={ASSETS.icons.calendar}
                    alt=""
                    className="size-3.5 invert"
                  />
                }
              >
                Set hours
              </Button>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col justify-between gap-4 p-7">
            <div>
              <div className="flex size-[30px] items-center justify-center rounded-full bg-[#f1f0ec] text-[13px] font-semibold text-[#353241]">
                2
              </div>
              <h3 className="mt-3 text-[16px] font-semibold text-[#353241]">
                Confirm booking rules
              </h3>
              <p className="mt-1.5 text-[14px] leading-[20px] text-[#5f5f69]">
                Set minimum notice, breaks between calls, and date overrides.
              </p>
            </div>
            <div>
              <Button variant="secondary" size="sm" onClick={onStartSetup}>
                Review rules
              </Button>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col justify-between gap-4 p-7">
            <div>
              <div className="flex size-[30px] items-center justify-center rounded-full bg-[#f1f0ec] text-[13px] font-semibold text-[#353241]">
                3
              </div>
              <div className="mt-3 flex items-center gap-2">
                <h3 className="text-[16px] font-semibold text-[#353241]">
                  Share your link
                </h3>
                <span className="rounded-full bg-[#f1f0ec] px-2.5 py-0.5 text-[11px] font-medium text-[#5f5f69]">
                  Optional
                </span>
              </div>
              <p className="mt-1.5 text-[14px] leading-[20px] text-[#5f5f69]">
                Add your booking link to your bio, stories, and brand emails.
              </p>
            </div>
            <div>
              <Button
                variant="secondary"
                size="sm"
                onClick={onCopyBookingLink}
              >
                Copy booking link
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

