import { NextResponse } from "next/server";
import { getPersistedAccounts } from "@/lib/session";
import { findUserByIdentifier } from "@/lib/store";
import { validateEmail, validatePhone } from "@/lib/validators";
import { AuthIdentifierType } from "@/types/auth";

export async function POST(request: Request) {
  await getPersistedAccounts();
  const body = (await request.json().catch(() => ({}))) as {
    identifier?: string;
    method?: AuthIdentifierType;
  };

  const method: AuthIdentifierType = body.method === "phone" ? "phone" : "email";
  const identifier = (body.identifier || "").trim();

  const validationError =
    method === "email"
      ? validateEmail(identifier)
      : validatePhone(identifier);

  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const existing = findUserByIdentifier(identifier, method);

  return NextResponse.json({
    exists: Boolean(existing),
    method,
    identifier,
  });
}

