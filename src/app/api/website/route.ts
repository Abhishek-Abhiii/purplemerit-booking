import { NextResponse } from "next/server";
import { getAuthenticatedUser, setAuthCookies } from "@/lib/session";
import { getStore, sanitizeUser, upsertUserInStore } from "@/lib/store";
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
  let record = store.users.find((u) => u.id === sessionUser.id);
  if (!record) {
    record = upsertUserInStore({ ...sessionUser });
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

  const response = NextResponse.json({
    user: sanitizeUser(record),
  });
  await setAuthCookies(response, record);
  return response;
}

