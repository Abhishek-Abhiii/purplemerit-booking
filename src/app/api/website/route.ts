import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/session";
import { getStore, sanitizeUser } from "@/lib/store";
import { WebsiteFontFamily, WebsiteThemeColor } from "@/types/auth";

export async function PATCH(request: Request) {
  const sessionUser = await getAuthenticatedUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    color?: WebsiteThemeColor;
    font?: WebsiteFontFamily;
    completeOnboarding?: boolean;
  };

  const store = getStore();
  const record = store.users.find((u) => u.id === sessionUser.id);
  if (!record) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (body.color) {
    record.websiteTheme.color = body.color;
  }
  if (body.font) {
    record.websiteTheme.font = body.font;
  }
  if (body.completeOnboarding) {
    record.websiteCustomized = true;
  }

  return NextResponse.json({
    user: sanitizeUser(record),
  });
}

