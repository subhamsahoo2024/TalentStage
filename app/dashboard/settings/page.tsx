// ==============================================
// Settings Page — /dashboard/settings
// ==============================================

import { auth } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import SettingsClient from "@/components/settings-client";
import type { UserProfile } from "@/types";

export const metadata = {
  title: "Settings — TalentStage Dashboard",
};

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth");

  const profilesCollection = await getCollection<UserProfile>("profiles");
  const profile = await profilesCollection.findOne({
    _id: new ObjectId(session.user.id),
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
