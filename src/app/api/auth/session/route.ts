import { NextResponse } from "next/server";
import { getAuthenticatedUser, SESSION_COOKIE_NAME } from "@/lib/session";

export async function GET() {
  const user = await getAuthenticatedUser();
  return NextResponse.json({ user });
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}

