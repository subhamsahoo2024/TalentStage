// ==============================================
// Dashboard Layout — Shared Sidebar + Content Shell
// ==============================================

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/dashboard-shell";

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
  if (!session?.user) {
    redirect("/auth");
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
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
      avatarUrl={profile.avatarUrl}
      isPro={profile.isPro}
    >
      {children}
    </DashboardShell>
  );
}
