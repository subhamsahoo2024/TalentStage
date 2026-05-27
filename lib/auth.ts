// ==============================================
// Auth.js (NextAuth v5) Configuration
// ==============================================

import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        mode: { label: "Mode", type: "text" }, // "signin" | "signup"
      },
      async authorize(credentials) {
        const email = credentials.email as string;
        const password = credentials.password as string;
        const mode = credentials.mode as string;

        if (!email || !password) return null;

        if (mode === "signup") {
          // Check if user already exists
          const existingUser = await prisma.user.findUnique({
            where: { email },
          });
          if (existingUser) {
            throw new Error("An account with this email already exists.");
          }

          // Create new user
          const hashedPassword = await bcrypt.hash(password, 12);
          const newUser = await prisma.user.create({
            data: {
              email,
              hashedPassword,
              profile: {
                create: {
                  fullName: "",
                  roleSelection: "",
                  onboardingComplete: false,
                },
              },
            },
            include: { profile: true },
          });

          return {
            id: newUser.id,
            email: newUser.email,
            name: newUser.profile?.fullName || "",
          };
        }

        // Sign In flow
        const user = await prisma.user.findUnique({
          where: { email },
          include: { profile: true },
        });

        if (!user) {
          throw new Error("No account found with this email.");
        }

        const passwordMatch = await bcrypt.compare(password, user.hashedPassword);
        if (!passwordMatch) {
          throw new Error("Invalid password.");
        }

        return {
          id: user.id,
          email: user.email,
          name: user.profile?.fullName || "",
        };
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/auth",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token?.id) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  secret: process.env.AUTH_SECRET,
});
