import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import { getOrCreateBookingsForUser } from "@/lib/store";
import { BookingsWorkspaceClient } from "@/features/bookings/components/BookingsWorkspaceClient";

export default async function BookingsPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/auth");
  }

  const bookings = getOrCreateBookingsForUser(user.id);

  return (
    <BookingsWorkspaceClient initialUser={user} initialBookings={bookings} />
  );
}

