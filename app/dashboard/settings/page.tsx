// ==============================================
// Settings Page — /dashboard/settings
// ==============================================

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import SettingsClient from "@/components/settings-client";

export const metadata = {
  title: "Settings — TalentStage Dashboard",
};

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth");

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });
  if (!profile) redirect("/auth/onboarding");

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-zinc-400 mt-1">
          Manage your account and billing preferences.
        </p>
      </div>

      <SettingsClient
        fullName={profile.fullName}
        bio={profile.bio || ""}
        hourlyRate={profile.hourlyRate || 0}
        skills={profile.skills}
        isPro={profile.isPro}
        email={session.user.email}
      />
    </div>
  );
}
