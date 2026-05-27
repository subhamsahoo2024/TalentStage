// ==============================================
// Auth.js (NextAuth v5) Configuration
// ==============================================
// Credentials provider with native MongoDB integration.
// Stores user profiles and credentials securely in MongoDB.

import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { getCollection } from "@/lib/mongodb";
import { UserProfile } from "@/types";
import { ObjectId } from "mongodb";

console.log("✓ Auth.js (NextAuth v5): Initialized with Credentials provider");

export const { handlers, signIn, signOut, auth } = NextAuth({
  pages: {
    signIn: "/auth",
    error: "/auth",
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        mode: { label: "Mode", type: "text" }, // "signin" | "signup"
      },
      async authorize(credentials) {
        const email = credentials?.email as string;
        const password = credentials?.password as string;
        const mode = credentials?.mode as string;

        if (!email || !password) return null;

        const profilesCollection = await getCollection<UserProfile>("profiles");

        if (mode === "signup") {
          // Check if user already exists
          const existingUser = await profilesCollection.findOne({ email });
          if (existingUser) {
            throw new Error("An account with this email already exists.");
          }

          // Create new user profile
          const hashedPassword = await bcrypt.hash(password, 12);
          const newProfile: UserProfile = {
            email,
            hashedPassword,
            fullName: "",
            roleSelection: "FREELANCER",
            bio: "",
            hourlyRate: 0,
            skills: [],
            verifiedSkills: [],
            isPro: false,
            walletBalance: 0,
            onboardingComplete: false,
            createdAt: new Date(),
            updatedAt: new Date(),
          };

          const result = await profilesCollection.insertOne(newProfile as any);
          return {
            id: result.insertedId.toString(),
            email,
            name: "",
          };
        } else if (mode === "signin") {
          // Find user and verify password
          const user = await profilesCollection.findOne({ email });
          if (!user) {
            throw new Error("No account found with this email.");
          }

          const passwordMatch = await bcrypt.compare(
            password,
            user.hashedPassword,
          );
          if (!passwordMatch) {
            throw new Error("Invalid password.");
          }

          return {
            id: user._id!.toString(),
            email: user.email,
            name: user.fullName,
          };
        }

        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
      }
      return session;
    },
  },
  secret: process.env.AUTH_SECRET,
});
