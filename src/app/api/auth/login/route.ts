import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/session";
import {
  findUserByIdentifier,
  resolveNextStep,
  sanitizeUser,
} from "@/lib/store";
import { validateEmail } from "@/lib/validators";

export async function POST(request: Request) {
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
  const response = NextResponse.json({
    user,
    nextStep: resolveNextStep(user),
  });
  response.cookies.set(SESSION_COOKIE_NAME, user.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
  return response;
}

