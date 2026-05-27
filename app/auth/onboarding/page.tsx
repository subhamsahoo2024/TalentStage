// ==============================================
// Onboarding Page — /auth/onboarding
// ==============================================

import OnboardingForm from "@/components/onboarding-form";
import { auth } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { Zap } from "lucide-react";
import type { UserProfile } from "@/types";

export const metadata = {
  title: "Complete Your Profile — TalentStage",
  description: "Set up your TalentStage profile and choose your role.",
};

export default async function OnboardingPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth");
  }

  // Check if onboarding is already complete
  const profilesCollection = await getCollection<UserProfile>("profiles");
  const profile = await profilesCollection.findOne({
    _id: new ObjectId(session.user.id),
  });

  if (profile?.onboardingComplete) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-indigo-600/8 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-600/30">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">TalentStage</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Set Up Your Profile
          </h1>
          <p className="text-zinc-400">
            Tell us about yourself to personalize your experience.
          </p>
        </div>

        {/* Onboarding Form */}
        <div className="glass-card p-8">
          <OnboardingForm userId={session.user.id} />
        </div>
      </div>
    </div>
  );
}
