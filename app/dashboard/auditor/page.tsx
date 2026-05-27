// ==============================================
// AI Portfolio Auditor — /dashboard/auditor
// ==============================================

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import AuditorClient from "@/components/auditor-client";

export const metadata = {
  title: "AI Auditor — TalentStage Dashboard",
};

export default async function AuditorPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth");

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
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

      <AuditorClient
        bio={profile.bio || ""}
        skills={profile.skills}
      />
    </div>
  );
}
