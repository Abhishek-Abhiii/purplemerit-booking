import {
  AuthIdentifierType,
  AuthResponse,
  CheckIdentifierResponse,
  CreatorUser,
  WebsiteFontFamily,
  WebsiteThemeColor,
} from "@/types/auth";
import {
  BookingRules,
  BookingsDashboardState,
  DateOverride,
  DayAvailability,
  UpcomingCallState,
} from "@/types/booking";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });

  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
  } & T;

  if (!response.ok) {
    throw new ApiError(payload.error || "Request failed", response.status);
  }

  return payload;
}

export const authApi = {
  getSession: () => requestJson<{ user: CreatorUser | null }>("/api/auth/session"),

  logout: () =>
    requestJson<{ ok: boolean }>("/api/auth/session", { method: "DELETE" }),

  checkIdentifier: (identifier: string, method: AuthIdentifierType) =>
    requestJson<CheckIdentifierResponse>("/api/auth/check-identifier", {
      method: "POST",
      body: JSON.stringify({ identifier, method }),
    }),

  loginWithEmail: (email: string, password: string) =>
    requestJson<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  signupWithEmail: (email: string, password: string) =>
    requestJson<AuthResponse>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  verifyOtp: (phone: string, code: string) =>
    requestJson<AuthResponse>("/api/auth/otp", {
      method: "POST",
      body: JSON.stringify({ phone, code }),
    }),

  socialSignIn: (provider: "google" | "apple") =>
    requestJson<AuthResponse>("/api/auth/otp", {
      method: "POST",
      body: JSON.stringify({ provider }),
    }),

  requestPasswordReset: (email: string) =>
    requestJson<{ sent: boolean; email: string; message: string }>(
      "/api/auth/forgot-password",
      {
        method: "POST",
        body: JSON.stringify({ email }),
      }
    ),

  completeProfile: (data: {
    firstName: string;
    lastName: string;
    username: string;
    avatarUrl?: string;
  }) =>
    requestJson<AuthResponse>("/api/profile", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateWebsite: (data: {
    color?: WebsiteThemeColor;
    font?: WebsiteFontFamily;
    completeOnboarding?: boolean;
  }) =>
    requestJson<{ user: CreatorUser }>("/api/website", {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
};

export const bookingsApi = {
  getState: () =>
    requestJson<{ user: CreatorUser; bookings: BookingsDashboardState }>(
      "/api/bookings"
    ),

  completeSetup: () =>
    requestJson<{ bookings: BookingsDashboardState }>("/api/bookings", {
      method: "PATCH",
      body: JSON.stringify({ action: "complete_setup" }),
    }),

  acceptRequest: (requestId: string) =>
    requestJson<{ bookings: BookingsDashboardState }>("/api/bookings", {
      method: "PATCH",
      body: JSON.stringify({ action: "accept_request", requestId }),
    }),

  declineRequest: (requestId: string) =>
    requestJson<{ bookings: BookingsDashboardState }>("/api/bookings", {
      method: "PATCH",
      body: JSON.stringify({ action: "decline_request", requestId }),
    }),

  undoDecline: (requestId: string) =>
    requestJson<{ bookings: BookingsDashboardState }>("/api/bookings", {
      method: "PATCH",
      body: JSON.stringify({ action: "undo_decline", requestId }),
    }),

  cancelUpcoming: (callId: string) =>
    requestJson<{ bookings: BookingsDashboardState }>("/api/bookings", {
      method: "PATCH",
      body: JSON.stringify({ action: "cancel_upcoming", callId }),
    }),

  updateCallState: (callId: string, callState: UpcomingCallState) =>
    requestJson<{ bookings: BookingsDashboardState }>("/api/bookings", {
      method: "PATCH",
      body: JSON.stringify({ action: "update_call_state", callId, callState }),
    }),

  saveAvailability: (
    timezone: string,
    weeklyHours: DayAvailability[],
    rules: BookingRules
  ) =>
    requestJson<{ bookings: BookingsDashboardState }>("/api/bookings", {
      method: "PATCH",
      body: JSON.stringify({
        action: "save_availability",
        timezone,
        weeklyHours,
        rules,
      }),
    }),

  addOverride: (override: DateOverride) =>
    requestJson<{ bookings: BookingsDashboardState }>("/api/bookings", {
      method: "PATCH",
      body: JSON.stringify({ action: "add_override", override }),
    }),

  removeOverride: (overrideId: string) =>
    requestJson<{ bookings: BookingsDashboardState }>("/api/bookings", {
      method: "PATCH",
      body: JSON.stringify({ action: "remove_override", overrideId }),
    }),
};

