import { redirect } from "next/navigation";
import { getAuthenticatedUser, getPersistedBookings } from "@/lib/session";
import { BookingsWorkspaceClient } from "@/features/bookings/components/BookingsWorkspaceClient";

export const dynamic = "force-dynamic";

export default async function BookingsPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/auth");
  }

  const bookings = await getPersistedBookings(user);

  return (
    <BookingsWorkspaceClient initialUser={user} initialBookings={bookings} />
  );
}

