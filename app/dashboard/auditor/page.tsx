// ==============================================
// AI Portfolio Auditor — /dashboard/auditor
// ==============================================

import { auth } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import AuditorClient from "@/components/auditor-client";
import type { UserProfile } from "@/types";

export const metadata = {
  title: "AI Auditor — TalentStage Dashboard",
};

export default async function AuditorPage() {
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
        <h1 className="text-2xl font-bold text-white">AI Portfolio Auditor</h1>
        <p className="text-zinc-400 mt-1">
          Get instant, AI-powered optimization recommendations for your profile.
        </p>
      </div>

      <AuditorClient bio={profile.bio || ""} skills={profile.skills || []} />
    </div>
  );
}
