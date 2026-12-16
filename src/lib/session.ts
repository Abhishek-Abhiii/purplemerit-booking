import { cookies } from "next/headers";
import { getStore, sanitizeUser } from "./store";
import { CreatorUser } from "@/types/auth";

export const SESSION_COOKIE_NAME = "creators_session";

export async function getAuthenticatedUser(): Promise<CreatorUser | null> {
  const cookieStore = await cookies();
  const userId = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!userId) return null;

  const store = getStore();
  const record = store.users.find((u) => u.id === userId);
  return record ? sanitizeUser(record) : null;
}

