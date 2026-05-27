// ==============================================
// Dashboard Layout — Shared Sidebar + Content Shell
// ==============================================

import { auth } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import DashboardShell from "@/components/dashboard-shell";
import type { UserProfile } from "@/types";

export const metadata = {
  title: "Dashboard — TalentStage",
  description: "Your TalentStage workspace.",
};

export default async function DashboardLayout({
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

  return (
    <DashboardShell
      userId={session.user.id}
      userEmail={session.user.email}
      fullName={profile.fullName}
      roleSelection={profile.roleSelection}
      avatarUrl={profile.profilePictureUrl || null}
      isPro={profile.isPro}
    >
      {children}
    </DashboardShell>
  );
}
