import { NextResponse } from "next/server";
import { validateEmail } from "@/lib/validators";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    email?: string;
  };
  const email = (body.email || "").trim();
  const err = validateEmail(email);
  if (err) {
    return NextResponse.json({ error: err }, { status: 400 });
  }

  return NextResponse.json({
    sent: true,
    email,
    message: `Reset link sent to ${email}`,
  });
}

