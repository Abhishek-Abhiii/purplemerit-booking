import { NextResponse } from "next/server";
import {
  getAuthenticatedUser,
  getPersistedAccounts,
  setAuthCookies,
} from "@/lib/session";
import {
  getStore,
  resolveNextStep,
  sanitizeUser,
  upsertUserInStore,
} from "@/lib/store";
import { validateUsername } from "@/lib/validators";

export async function POST(request: Request) {
  const sessionUser = await getAuthenticatedUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await getPersistedAccounts();

  const body = (await request.json().catch(() => ({}))) as {
    firstName?: string;
    lastName?: string;
    username?: string;
    avatarUrl?: string;
  };

  const firstName = (body.firstName || "").trim();
  const lastName = (body.lastName || "").trim();
  const username = (body.username || "").trim().toLowerCase();

  if (!firstName) {
    return NextResponse.json(
      { error: "First name is required." },
      { status: 400 }
    );
  }
  if (!lastName) {
    return NextResponse.json(
      { error: "Last name is required." },
      { status: 400 }
    );
  }

  const usernameErr = validateUsername(username);
  if (usernameErr) {
    return NextResponse.json({ error: usernameErr }, { status: 400 });
  }

  const store = getStore();
  const takenByOther =
    store.reservedUsernames.has(username) ||
    store.users.some(
      (u) => u.id !== sessionUser.id && u.username.toLowerCase() === username
    );

  if (takenByOther) {
    return NextResponse.json(
      { error: "This username is already taken. Try another one." },
      { status: 409 }
    );
  }

  let record = store.users.find((u) => u.id === sessionUser.id);
  if (!record) {
    record = upsertUserInStore({ ...sessionUser });
  }

  record.firstName = firstName;
  record.lastName = lastName;
  record.username = username;
  if (body.avatarUrl) {
    record.avatarUrl = body.avatarUrl;
  }
  record.profileCompleted = true;

  const user = sanitizeUser(record);
  const response = NextResponse.json({
    user,
    nextStep: resolveNextStep(user),
  });
  await setAuthCookies(response, record);
  return response;
}

