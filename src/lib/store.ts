import { CreatorUser } from "@/types/auth";
import { BookingsDashboardState } from "@/types/booking";

export interface StoredUserRecord extends CreatorUser {
  password?: string;
}

interface AppMemoryStore {
  users: StoredUserRecord[];
  reservedUsernames: Set<string>;
  bookingsByUser: Map<string, BookingsDashboardState>;
}

const DEFAULT_BOOKINGS_STATE = (): BookingsDashboardState => ({
  isFirstTimeSetup: false,
  setupCompletedSteps: 3,
  timezone: "Asia/Kolkata (IST)",
  requests: [
    {
      id: "req-priya",
      audience: "fans",
      requesterName: "Priya Sharma",
      requesterHandle: "@priya.wellness",
      requesterInitial: "P",
      requesterBadge: "First-time booking",
      memberSince: "Fan since Aug 2026",
      format: "Video",
      durationMin: 30,
      priceInr: 1500,
      dateLabel: "Thu, Oct 8",
      timeRangeLabel: "4:00 – 4:30 PM",
      fullWhenLabel: "Thu, Oct 8 · 4:00 – 4:30 PM IST",
      respondInLabel: "Respond in 22h",
      conflictNote:
        "1 other request for this time · the first accepted books it",
      message:
        "Excited to chat about my wellness routine and how you stay consistent during busy travel weeks!",
      status: "pending",
    },
    {
      id: "req-rohan",
      audience: "fans",
      requesterName: "Rohan Mehta",
      requesterHandle: "@rohan.lifts",
      requesterInitial: "R",
      requesterBadge: "Booked 2 calls before",
      memberSince: "Fan since Mar 2026",
      format: "Voice",
      durationMin: 15,
      priceInr: 800,
      dateLabel: "Fri, Oct 9",
      timeRangeLabel: "11:00 – 11:15 AM",
      fullWhenLabel: "Fri, Oct 9 · 11:00 – 11:15 AM IST",
      respondInLabel: "Respond in 40h",
      message:
        "Quick fitness Q&A, following up on your mobility routine from last month.",
      status: "pending",
    },
    {
      id: "req-zomato",
      audience: "brands",
      requesterName: "Zomato Brand Team",
      requesterHandle: "@zomato.partners",
      requesterInitial: "Z",
      requesterBadge: "Campaign brief · Paid",
      memberSince: "Verified brand",
      format: "Video",
      durationMin: 30,
      priceInr: 8500,
      dateLabel: "Thu, Oct 8",
      timeRangeLabel: "2:00 – 2:30 PM",
      fullWhenLabel: "Thu, Oct 8 · 2:00 – 2:30 PM IST",
      respondInLabel: "Respond in 18h",
      message:
        "Discussing deliverables and timeline for our Q4 mindful eating campaign.",
      status: "pending",
    },
    {
      id: "req-nykaa",
      audience: "brands",
      requesterName: "Nykaa Wellness",
      requesterHandle: "@nykaawellness",
      requesterInitial: "N",
      requesterBadge: "Repeat partner",
      memberSince: "Verified brand",
      format: "Video",
      durationMin: 45,
      priceInr: 12000,
      dateLabel: "Sat, Oct 10",
      timeRangeLabel: "3:00 – 3:45 PM",
      fullWhenLabel: "Sat, Oct 10 · 3:00 – 3:45 PM IST",
      respondInLabel: "Respond in 36h",
      message:
        "Walkthrough of our winter self-care launch and creator ambassador options.",
      status: "pending",
    },
  ],
  upcoming: [
    {
      id: "up-kabir",
      audience: "fans",
      dayOfWeek: "TODAY",
      dayNumber: "5",
      isoDate: "2026-10-05",
      participantName: "Kabir Singh",
      participantInitial: "K",
      format: "Video",
      durationMin: 30,
      priceInr: 1500,
      dateLabel: "Today",
      timeRangeLabel: "4:00 – 4:30 PM",
      startsInLabel: "Starts in 2h 15m",
      callState: "scheduled",
    },
    {
      id: "up-ananya",
      audience: "fans",
      dayOfWeek: "WED",
      dayNumber: "7",
      isoDate: "2026-10-21",
      participantName: "Ananya Rao",
      participantInitial: "A",
      format: "Voice",
      durationMin: 15,
      priceInr: 800,
      dateLabel: "Wed, Oct 21",
      timeRangeLabel: "6:00 – 6:15 PM",
      callState: "scheduled",
    },
    {
      id: "up-meera",
      audience: "fans",
      dayOfWeek: "SAT",
      dayNumber: "10",
      isoDate: "2026-10-10",
      participantName: "Meera Iyer",
      participantInitial: "M",
      format: "Video",
      durationMin: 30,
      priceInr: 1500,
      dateLabel: "Sat, Oct 10",
      timeRangeLabel: "12:00 – 12:30 PM",
      callState: "scheduled",
    },
    {
      id: "up-mamaearth",
      audience: "brands",
      dayOfWeek: "THU",
      dayNumber: "22",
      isoDate: "2026-10-22",
      participantName: "Mamaearth",
      participantInitial: "M",
      format: "Video",
      durationMin: 30,
      priceInr: 9000,
      dateLabel: "Thu, Oct 22",
      timeRangeLabel: "2:00 – 2:30 PM",
      callState: "scheduled",
    },
  ],
  pastCalls: [
    {
      id: "past-arjun",
      audience: "fans",
      dayOfWeek: "MON",
      dayNumber: "28",
      isoDate: "2026-09-28",
      participantName: "Arjun Nair",
      participantInitial: "A",
      format: "Video",
      durationMin: 30,
      priceInr: 1500,
      dateLabel: "Mon, Sep 28",
      timeRangeLabel: "5:00 – 5:30 PM",
      callState: "completed",
    },
    {
      id: "past-boat",
      audience: "brands",
      dayOfWeek: "FRI",
      dayNumber: "25",
      isoDate: "2026-09-25",
      participantName: "boAt Lifestyle",
      participantInitial: "B",
      format: "Video",
      durationMin: 45,
      priceInr: 11000,
      dateLabel: "Fri, Sep 25",
      timeRangeLabel: "1:00 – 1:45 PM",
      callState: "completed",
    },
  ],
  weeklyHours: [
    {
      day: "Monday",
      enabled: true,
      blocks: [
        { id: "mon-1", start: "10:00 AM", end: "1:00 PM" },
        { id: "mon-2", start: "3:00 PM", end: "6:00 PM" },
      ],
    },
    {
      day: "Tuesday",
      enabled: true,
      blocks: [
        { id: "tue-1", start: "10:00 AM", end: "1:00 PM" },
        { id: "tue-2", start: "2:00 PM", end: "6:00 PM" },
      ],
    },
    {
      day: "Wednesday",
      enabled: true,
      blocks: [{ id: "wed-1", start: "10:00 AM", end: "6:00 PM" }],
    },
    {
      day: "Thursday",
      enabled: true,
      blocks: [
        { id: "thu-1", start: "11:00 AM", end: "1:00 PM" },
        { id: "thu-2", start: "2:00 PM", end: "6:00 PM" },
      ],
    },
    {
      day: "Friday",
      enabled: true,
      blocks: [{ id: "fri-1", start: "10:00 AM", end: "4:00 PM" }],
    },
    {
      day: "Saturday",
      enabled: true,
      blocks: [{ id: "sat-1", start: "11:00 AM", end: "2:00 PM" }],
    },
    {
      day: "Sunday",
      enabled: false,
      blocks: [],
    },
  ],
  overrides: [
    {
      id: "ovr-travelling",
      monthLabel: "OCT",
      daysLabel: "15–18",
      startDate: "2026-10-15",
      endDate: "2026-10-18",
      title: "Travelling",
      subtitle: "Unavailable all day",
    },
  ],
  rules: {
    breakBetweenCalls: "15 min",
    noticeBeforeBooking: "24 hours",
    bookUpTo: "30 days ahead",
  },
});

const globalForStore = globalThis as unknown as {
  __purplemeritStore?: AppMemoryStore;
};

function createInitialStore(): AppMemoryStore {
  const existingCreator: StoredUserRecord = {
    id: "creator-karina",
    email: "karinadang.design@gmail.com",
    phone: "+919876543210",
    password: "Password123!",
    firstName: "Aanya",
    lastName: "Kapoor",
    username: "aanya",
    bio: "Yoga teacher & wellness coach · slow living advocate. Sharing what’s helping me build a life that feels good, one mindful step at a time.",
    avatarUrl: "/assets/images/avatar-1.png",
    profileCompleted: true,
    websiteCustomized: true,
    websiteTheme: {
      color: "purple",
      font: "Geist",
    },
  };

  const secondaryCreator: StoredUserRecord = {
    id: "creator-aanya",
    email: "aanya@creators.app",
    phone: "+919811122233",
    password: "Password123!",
    firstName: "Aanya",
    lastName: "Kapoor",
    username: "aanya-kapoor",
    bio: "Wellness coach & digital creator.",
    avatarUrl: "/assets/images/avatar-1.png",
    profileCompleted: true,
    websiteCustomized: true,
    websiteTheme: {
      color: "purple",
      font: "Geist",
    },
  };

  const bookingsByUser = new Map<string, BookingsDashboardState>();
  bookingsByUser.set(existingCreator.id, DEFAULT_BOOKINGS_STATE());
  bookingsByUser.set(secondaryCreator.id, DEFAULT_BOOKINGS_STATE());

  return {
    users: [existingCreator, secondaryCreator],
    reservedUsernames: new Set(["taken", "admin", "support", "creators", "aanya"]),
    bookingsByUser,
  };
}

export function getStore(): AppMemoryStore {
  if (!globalForStore.__purplemeritStore) {
    globalForStore.__purplemeritStore = createInitialStore();
  }
  return globalForStore.__purplemeritStore;
}

export function sanitizeUser(record: StoredUserRecord): CreatorUser {
  const { password: _removed, ...user } = record;
  void _removed;
  return user;
}

export function upsertUserInStore(record: StoredUserRecord): StoredUserRecord {
  const store = getStore();
  const idx = store.users.findIndex((u) => u.id === record.id);
  if (idx >= 0) {
    store.users[idx] = { ...store.users[idx], ...record };
    return store.users[idx];
  }
  store.users.push(record);
  return record;
}

export function findUserByIdentifier(
  identifier: string,
  method: "email" | "phone"
): StoredUserRecord | undefined {
  const store = getStore();
  const normalized =
    method === "email"
      ? identifier.trim().toLowerCase()
      : identifier.replace(/\D/g, "");

  return store.users.find((u) => {
    if (method === "email") {
      return u.email?.toLowerCase() === normalized;
    }
    const uDigits = (u.phone || "").replace(/\D/g, "");
    if (!uDigits || !normalized) return false;
    if (uDigits === normalized || uDigits.endsWith(normalized) || normalized.endsWith(uDigits)) {
      return true;
    }
    return (
      uDigits.length >= 10 &&
      normalized.length >= 10 &&
      uDigits.slice(-10) === normalized.slice(-10)
    );
  });
}

export function getOrCreateBookingsForUser(
  userId: string,
  isNewCreator = false
): BookingsDashboardState {
  const store = getStore();
  let state = store.bookingsByUser.get(userId);
  if (!state) {
    state = DEFAULT_BOOKINGS_STATE();
    if (isNewCreator) {
      state.isFirstTimeSetup = true;
      state.setupCompletedSteps = 0;
    }
    store.bookingsByUser.set(userId, state);
  }
  return state;
}

export function resolveNextStep(
  user: CreatorUser
): "dashboard" | "profile" | "website" {
  if (!user.profileCompleted) return "profile";
  if (!user.websiteCustomized) return "website";
  return "dashboard";
}

