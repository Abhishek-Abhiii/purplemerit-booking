import { deflateRawSync, inflateRawSync } from "zlib";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  getOrCreateBookingsForUser,
  getStore,
  sanitizeUser,
  StoredUserRecord,
  upsertUserInStore,
} from "./store";
import { CreatorUser } from "@/types/auth";
import { BookingsDashboardState } from "@/types/booking";

export const SESSION_COOKIE_NAME = "creators_session";
export const ACCOUNTS_COOKIE_NAME = "creators_accounts";
export const BOOKINGS_COOKIE_NAME = "creators_bookings";

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};

const MAX_COOKIE_ACCOUNTS = 5;

function stripLargeAvatar<T extends { avatarUrl?: string }>(record: T): T {
  if (
    record.avatarUrl &&
    record.avatarUrl.startsWith("data:") &&
    record.avatarUrl.length > 512
  ) {
    return { ...record, avatarUrl: undefined };
  }
  return record;
}

function encodeBase64UrlJson(value: unknown): string {
  return Buffer.from(JSON.stringify(value), "utf8").toString("base64url");
}

function decodeBase64UrlJson<T>(raw: string | undefined): T | null {
  if (!raw) return null;
  try {
    const json = Buffer.from(raw, "base64url").toString("utf8");
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

export function encodeSessionCookie(user: CreatorUser): string {
  return encodeBase64UrlJson(stripLargeAvatar(user));
}

export function decodeSessionCookie(raw: string | undefined): CreatorUser | null {
  if (!raw) return null;
  const parsed = decodeBase64UrlJson<Partial<CreatorUser>>(raw);
  if (parsed && typeof parsed.id === "string" && parsed.websiteTheme) {
    return parsed as CreatorUser;
  }
  // Support legacy plain user-id cookie values
  const store = getStore();
  const legacy = store.users.find((u) => u.id === raw);
  return legacy ? sanitizeUser(legacy) : null;
}

export function encodeBookingsCookie(
  userId: string,
  bookings: BookingsDashboardState
): string {
  const compressed = deflateRawSync(
    Buffer.from(JSON.stringify({ userId, bookings }), "utf8")
  );
  return compressed.toString("base64url");
}

export function decodeBookingsCookie(
  raw: string | undefined,
  expectedUserId: string
): BookingsDashboardState | null {
  if (!raw) return null;
  try {
    const inflated = inflateRawSync(Buffer.from(raw, "base64url")).toString(
      "utf8"
    );
    const parsed = JSON.parse(inflated) as {
      userId?: string;
      bookings?: BookingsDashboardState;
    };
    if (parsed.userId === expectedUserId && parsed.bookings) {
      return parsed.bookings;
    }
    return null;
  } catch {
    return null;
  }
}

export async function getPersistedAccounts(): Promise<StoredUserRecord[]> {
  const cookieStore = await cookies();
  const persisted = decodeBase64UrlJson<StoredUserRecord[]>(
    cookieStore.get(ACCOUNTS_COOKIE_NAME)?.value
  );
  if (Array.isArray(persisted)) {
    for (const account of persisted) {
      if (account && typeof account.id === "string") {
        upsertUserInStore(account);
      }
    }
  }
  return getStore().users;
}

export async function getAuthenticatedUser(): Promise<CreatorUser | null> {
  await getPersistedAccounts();
  const cookieStore = await cookies();
  const sessionUser = decodeSessionCookie(
    cookieStore.get(SESSION_COOKIE_NAME)?.value
  );
  if (!sessionUser) return null;

  const store = getStore();
  const existing = store.users.find((u) => u.id === sessionUser.id);
  if (!existing) {
    upsertUserInStore({ ...sessionUser });
    return sessionUser;
  }

  // Merge cookie updates (which carry cross-lambda state on serverless) with any
  // richer local in-memory fields such as a full cropped avatar data URL.
  const merged: StoredUserRecord = {
    ...existing,
    ...sessionUser,
    avatarUrl: sessionUser.avatarUrl ?? existing.avatarUrl,
  };
  upsertUserInStore(merged);
  return sanitizeUser(merged);
}

export async function getPersistedBookings(
  user: CreatorUser
): Promise<BookingsDashboardState> {
  const cookieStore = await cookies();
  const fromCookie = decodeBookingsCookie(
    cookieStore.get(BOOKINGS_COOKIE_NAME)?.value,
    user.id
  );
  if (fromCookie) {
    getStore().bookingsByUser.set(user.id, fromCookie);
    return fromCookie;
  }
  const isNewCreator = !user.profileCompleted && !user.websiteCustomized;
  return getOrCreateBookingsForUser(user.id, isNewCreator);
}

export async function setAuthCookies(
  response: NextResponse,
  record: StoredUserRecord,
  options?: { bookings?: BookingsDashboardState }
): Promise<void> {
  const cookieStore = await cookies();
  const existingAccounts =
    decodeBase64UrlJson<StoredUserRecord[]>(
      cookieStore.get(ACCOUNTS_COOKIE_NAME)?.value
    ) || [];

  const compactRecord = stripLargeAvatar(record);
  const nextAccounts = [
    compactRecord,
    ...existingAccounts.filter((a) => a.id !== compactRecord.id),
  ].slice(0, MAX_COOKIE_ACCOUNTS);

  response.cookies.set(
    SESSION_COOKIE_NAME,
    encodeSessionCookie(sanitizeUser(record)),
    COOKIE_OPTIONS
  );
  response.cookies.set(
    ACCOUNTS_COOKIE_NAME,
    encodeBase64UrlJson(nextAccounts),
    COOKIE_OPTIONS
  );

  if (options?.bookings) {
    setBookingsCookie(response, record.id, options.bookings);
  }
}

export function setBookingsCookie(
  response: NextResponse,
  userId: string,
  bookings: BookingsDashboardState
): void {
  const encoded = encodeBookingsCookie(userId, bookings);
  if (encoded.length <= 3800) {
    response.cookies.set(BOOKINGS_COOKIE_NAME, encoded, COOKIE_OPTIONS);
  }
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.delete(SESSION_COOKIE_NAME);
  response.cookies.delete(BOOKINGS_COOKIE_NAME);
}
