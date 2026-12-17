import { NextResponse } from "next/server";
import {
  getPersistedAccounts,
  getPersistedBookings,
  setAuthCookies,
} from "@/lib/session";
import {
  findUserByIdentifier,
  resolveNextStep,
  sanitizeUser,
} from "@/lib/store";
import { validateEmail } from "@/lib/validators";

export async function POST(request: Request) {
  await getPersistedAccounts();
  const body = (await request.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
  };

  const email = (body.email || "").trim();
  const password = body.password || "";

  const emailErr = validateEmail(email);
  if (emailErr) {
    return NextResponse.json({ error: emailErr }, { status: 400 });
  }
  if (!password) {
    return NextResponse.json(
      { error: "Please enter your password." },
      { status: 400 }
    );
  }

  const record = findUserByIdentifier(email, "email");
  if (!record || record.password !== password) {
    return NextResponse.json(
      { error: "Incorrect password. Please try again or reset it." },
      { status: 401 }
    );
  }

  const user = sanitizeUser(record);
  const bookings = await getPersistedBookings(user);
  const response = NextResponse.json({
    user,
    nextStep: resolveNextStep(user),
  });
  await setAuthCookies(response, record, { bookings });
  return response;
}

