// ==============================================
// Auth Server Actions
// ==============================================

"use server";

import { signIn, signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { RoleSelection } from "@/types";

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
  }
) {
  await prisma.profile.update({
    where: { userId },
    data: {
      fullName: data.fullName,
      roleSelection: data.roleSelection,
      bio: data.bio || null,
      hourlyRate: data.hourlyRate || null,
      skills: data.skills || [],
      onboardingComplete: true,
    },
  });

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
