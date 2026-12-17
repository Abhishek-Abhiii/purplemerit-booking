import { NextResponse } from "next/server";
import {
  getAuthenticatedUser,
  getPersistedBookings,
  setBookingsCookie,
} from "@/lib/session";
import {
  BookingRules,
  DateOverride,
  DayAvailability,
  UpcomingCallState,
} from "@/types/booking";

type BookingsPatchAction =
  | { action: "complete_setup" }
  | { action: "accept_request"; requestId: string }
  | { action: "decline_request"; requestId: string }
  | { action: "undo_decline"; requestId: string }
  | { action: "cancel_upcoming"; callId: string }
  | { action: "update_call_state"; callId: string; callState: UpcomingCallState }
  | {
      action: "save_availability";
      timezone: string;
      weeklyHours: DayAvailability[];
      rules: BookingRules;
    }
  | { action: "add_override"; override: DateOverride }
  | { action: "remove_override"; overrideId: string };

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bookings = await getPersistedBookings(user);
  return NextResponse.json({ user, bookings });
}

export async function PATCH(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as BookingsPatchAction | null;
  if (!body || !("action" in body)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const state = await getPersistedBookings(user);

  switch (body.action) {
    case "complete_setup": {
      state.isFirstTimeSetup = false;
      state.setupCompletedSteps = 3;
      break;
    }
    case "accept_request": {
      const target = state.requests.find((r) => r.id === body.requestId);
      if (target && target.status === "pending") {
        target.status = "accepted";
        const [dayOfWeekPart, restDate] = target.dateLabel.split(",");
        const dayNumMatch = (restDate || "").match(/\d+/);
        state.upcoming.unshift({
          id: `up-${target.id}`,
          audience: target.audience,
          dayOfWeek: (dayOfWeekPart || "NEW").trim().toUpperCase(),
          dayNumber: dayNumMatch ? dayNumMatch[0] : "8",
          isoDate: "2026-10-08",
          participantName: target.requesterName,
          participantInitial: target.requesterInitial,
          format: target.format,
          durationMin: target.durationMin,
          priceInr: target.priceInr,
          dateLabel: target.dateLabel,
          timeRangeLabel: target.timeRangeLabel,
          startsInLabel: "Confirmed",
          callState: "scheduled",
        });
      }
      break;
    }
    case "decline_request": {
      const target = state.requests.find((r) => r.id === body.requestId);
      if (target) {
        target.status = "declined";
      }
      break;
    }
    case "undo_decline": {
      const target = state.requests.find((r) => r.id === body.requestId);
      if (target && target.status === "declined") {
        target.status = "pending";
      }
      break;
    }
    case "cancel_upcoming": {
      const call = state.upcoming.find((c) => c.id === body.callId);
      if (call) {
        call.callState = "cancelled";
      }
      break;
    }
    case "update_call_state": {
      const call = state.upcoming.find((c) => c.id === body.callId);
      if (call) {
        call.callState = body.callState;
        if (body.callState === "join_window") {
          call.startsInLabel = "Starts in 8 min";
        } else if (body.callState === "live") {
          call.liveDurationLabel = "Live · started 2 min ago";
        } else {
          call.startsInLabel = "Starts in 2h 15m";
        }
      }
      break;
    }
    case "save_availability": {
      state.timezone = body.timezone;
      state.weeklyHours = body.weeklyHours;
      state.rules = body.rules;
      state.isFirstTimeSetup = false;
      state.setupCompletedSteps = 3;
      break;
    }
    case "add_override": {
      state.overrides.push(body.override);
      break;
    }
    case "remove_override": {
      state.overrides = state.overrides.filter((o) => o.id !== body.overrideId);
      break;
    }
  }

  const response = NextResponse.json({ bookings: state });
  setBookingsCookie(response, user.id, state);
  return response;
}

