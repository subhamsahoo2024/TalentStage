// ==============================================
// Auth Server Actions
// ==============================================

"use server";

import { signIn, signOut } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import type { RoleSelection, UserProfile } from "@/types";

// ---------- Sign In ----------

export async function signInAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  await signIn("credentials", {
    email,
    password,
    mode: "signin",
    redirectTo: "/dashboard",
  });
}

// ---------- Sign Up ----------

export async function signUpAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  await signIn("credentials", {
    email,
    password,
    mode: "signup",
    redirectTo: "/auth/onboarding",
  });
}

// ---------- Sign Out ----------

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}

// ---------- Complete Onboarding ----------

export async function completeOnboardingAction(
  userId: string,
  data: {
    fullName: string;
    roleSelection: RoleSelection;
    bio?: string;
    hourlyRate?: number;
    skills?: string[];
    companyName?: string;
  },
) {
  const profilesCollection = await getCollection<UserProfile>("profiles");

  await profilesCollection.updateOne(
    { _id: new ObjectId(userId) },
    {
      $set: {
        fullName: data.fullName,
        roleSelection: data.roleSelection,
        bio: data.bio || "",
        hourlyRate: data.hourlyRate || 0,
        skills: data.skills || [],
        onboardingComplete: true,
        updatedAt: new Date(),
      },
    },
  );

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
