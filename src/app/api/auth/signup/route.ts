import { NextResponse } from "next/server";
import { getPersistedAccounts, setAuthCookies } from "@/lib/session";
import {
  findUserByIdentifier,
  getOrCreateBookingsForUser,
  getStore,
  resolveNextStep,
  sanitizeUser,
} from "@/lib/store";
import { validateEmail, validatePasswordStrength } from "@/lib/validators";

export async function POST(request: Request) {
  await getPersistedAccounts();
  const body = (await request.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
  };

  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";

  const emailErr = validateEmail(email);
  if (emailErr) {
    return NextResponse.json({ error: emailErr }, { status: 400 });
  }

  const passwordErr = validatePasswordStrength(password);
  if (passwordErr) {
    return NextResponse.json({ error: passwordErr }, { status: 400 });
  }

  const existing = findUserByIdentifier(email, "email");
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const store = getStore();
  const id = `creator-${Date.now()}`;
  const newUser = {
    id,
    email,
    password,
    firstName: "",
    lastName: "",
    username: "",
    bio: "Yoga teacher & wellness coach · slow living advocate. Sharing what’s helping me build a life that feels good, one mindful step at a time.",
    profileCompleted: false,
    websiteCustomized: false,
    websiteTheme: {
      color: "purple" as const,
      font: "Geist" as const,
    },
  };

  store.users.push(newUser);
  const bookings = getOrCreateBookingsForUser(id, true);

  const user = sanitizeUser(newUser);
  const response = NextResponse.json({
    user,
    nextStep: resolveNextStep(user),
  });
  await setAuthCookies(response, newUser, { bookings });
  return response;
}

