import { NextResponse } from "next/server";
import {
  getPersistedAccounts,
  getPersistedBookings,
  setAuthCookies,
} from "@/lib/session";
import {
  findUserByIdentifier,
  getOrCreateBookingsForUser,
  getStore,
  resolveNextStep,
  sanitizeUser,
} from "@/lib/store";
import { validatePhone } from "@/lib/validators";

const VALID_DEMO_OTP = "123456";

export async function POST(request: Request) {
  await getPersistedAccounts();
  const body = (await request.json().catch(() => ({}))) as {
    phone?: string;
    code?: string;
    provider?: "google" | "apple";
  };

  if (body.provider) {
    // Social auth shortcut for demo/assignment testing (logs in as existing creator)
    const store = getStore();
    const record = store.users[0];
    const user = sanitizeUser(record);
    const bookings = await getPersistedBookings(user);
    const response = NextResponse.json({
      user,
      nextStep: resolveNextStep(user),
    });
    await setAuthCookies(response, record, { bookings });
    return response;
  }

  const phone = (body.phone || "").trim();
  const code = (body.code || "").trim();

  const phoneErr = validatePhone(phone);
  if (phoneErr) {
    return NextResponse.json({ error: phoneErr }, { status: 400 });
  }

  if (code !== VALID_DEMO_OTP) {
    return NextResponse.json(
      { error: "Incorrect code. Please check and try again (use 123456)." },
      { status: 401 }
    );
  }

  const store = getStore();
  let record = findUserByIdentifier(phone, "phone");
  let bookings;
  if (!record) {
    const id = `creator-${Date.now()}`;
    record = {
      id,
      phone,
      firstName: "",
      lastName: "",
      username: "",
      bio: "Yoga teacher & wellness coach · slow living advocate. Sharing what’s helping me build a life that feels good, one mindful step at a time.",
      profileCompleted: false,
      websiteCustomized: false,
      websiteTheme: {
        color: "purple",
        font: "Geist",
      },
    };
    store.users.push(record);
    bookings = getOrCreateBookingsForUser(id, true);
  }

  const user = sanitizeUser(record);
  if (!bookings) {
    bookings = await getPersistedBookings(user);
  }
  const response = NextResponse.json({
    user,
    nextStep: resolveNextStep(user),
  });
  await setAuthCookies(response, record, { bookings });
  return response;
}

