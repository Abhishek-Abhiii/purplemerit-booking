import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import { ProfileCompletionClient } from "@/features/auth/components/ProfileCompletionClient";

export const dynamic = "force-dynamic";

export default async function ProfileOnboardingPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/auth");
  }

  return (
    <ProfileCompletionClient
      initialFirstName={user.firstName}
      initialLastName={user.lastName}
      initialUsername={user.username}
      initialAvatarUrl={user.avatarUrl}
    />
  );
}

