// ==============================================
// Inbox Layout — Shares dashboard shell
// ==============================================

import { auth } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import type { UserProfile } from "@/types";

export default async function InboxLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/auth");

  const profilesCollection = await getCollection<UserProfile>("profiles");
  const profile = await profilesCollection.findOne({
    _id: new ObjectId(session.user.id),
  });

  if (!profile || !profile.onboardingComplete) {
    redirect("/auth/onboarding");
  }

  return <>{children}</>;
}
