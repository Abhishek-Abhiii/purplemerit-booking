import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import { WebsitePreviewClient } from "@/features/onboarding/components/WebsitePreviewClient";

export const dynamic = "force-dynamic";

export default async function WebsiteOnboardingPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/auth");
  }
  if (!user.profileCompleted) {
    redirect("/onboarding/profile");
  }

  return <WebsitePreviewClient user={user} />;
}

