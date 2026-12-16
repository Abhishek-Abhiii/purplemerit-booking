export type AudienceType = "fans" | "brands";

export type CallFormat = "Video" | "Voice";

export type CallRequestStatus = "pending" | "accepted" | "declined";

export type UpcomingCallState =
  | "scheduled"
  | "join_window"
  | "live"
  | "completed"
  | "cancelled";

export type DayOfWeek =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export interface CallRequest {
  id: string;
  audience: AudienceType;
  requesterName: string;
  requesterHandle: string;
  requesterInitial: string;
  requesterBadge: string;
  memberSince: string;
  format: CallFormat;
  durationMin: number;
  priceInr: number;
  dateLabel: string;
  timeRangeLabel: string;
  fullWhenLabel: string;
  respondInLabel: string;
  conflictNote?: string;
  message: string;
  status: CallRequestStatus;
}

export interface UpcomingCall {
  id: string;
  audience: AudienceType;
  dayOfWeek: string;
  dayNumber: string;
  isoDate: string;
  participantName: string;
  participantInitial: string;
  format: CallFormat;
  durationMin: number;
  priceInr: number;
  dateLabel: string;
  timeRangeLabel: string;
  startsInLabel?: string;
  callState: UpcomingCallState;
  liveDurationLabel?: string;
}

export interface TimeBlock {
  id: string;
  start: string;
  end: string;
}

export interface DayAvailability {
  day: DayOfWeek;
  enabled: boolean;
  blocks: TimeBlock[];
}

export interface DateOverride {
  id: string;
  monthLabel: string;
  daysLabel: string;
  startDate: string;
  endDate: string;
  title: string;
  subtitle: string;
}

export interface BookingRules {
  breakBetweenCalls: string;
  noticeBeforeBooking: string;
  bookUpTo: string;
}

export interface BookingsDashboardState {
  isFirstTimeSetup: boolean;
  setupCompletedSteps: number;
  timezone: string;
  requests: CallRequest[];
  upcoming: UpcomingCall[];
  pastCalls: UpcomingCall[];
  weeklyHours: DayAvailability[];
  overrides: DateOverride[];
  rules: BookingRules;
}

