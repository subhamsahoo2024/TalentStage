// ==============================================
// Dashboard Home — Role-Based Router
// ==============================================

import { auth } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { redirect } from "next/navigation";
import { UserProfile } from "@/types";
import { ObjectId } from "mongodb";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/auth");
  }

  const profilesCollection = await getCollection<UserProfile>("profiles");
  const profile = await profilesCollection.findOne({
    _id: new ObjectId(session.user.id),
  });

  if (!profile) {
    redirect("/auth/onboarding");
  }

  // Redirect based on role
  if (profile.roleSelection === "FREELANCER") {
    redirect("/dashboard/freelancer");
  } else if (profile.roleSelection === "CLIENT") {
    redirect("/dashboard/client");
  } else {
    // BOTH role - default to freelancer view
    redirect("/dashboard/freelancer");
  }
}
