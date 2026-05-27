// ==============================================
// AI Scoping Studio — /dashboard/scoping
// ==============================================

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import ScopingClient from "@/components/scoping-client";

export const metadata = {
  title: "AI Scoping Studio — TalentStage Dashboard",
};

export default async function ScopingPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth");

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">AI Scoping Studio</h1>
        <p className="text-zinc-400 mt-1">
          Turn a vague requirement into a structured project brief instantly.
        </p>
      </div>

      <ScopingClient />
    </div>
  );
}
