// ==============================================
// Auth Page — /auth
// ==============================================

import AuthForm from "@/components/auth-form";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Zap } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Sign In — TalentStage",
  description: "Sign in or create your TalentStage account.",
};

export default async function AuthPage() {
  const session = await auth();
  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center bg-zinc-950">
        {/* Background gradient orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-indigo-600/15 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px]" />

        <div className="relative z-10 max-w-md px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-600/30">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="text-3xl font-bold text-white tracking-tight">
              TalentStage
            </span>
          </div>

          <h1 className="text-4xl font-bold text-white mb-4 leading-tight">
            Where Elite Talent
            <br />
            <span className="gradient-text">Meets Opportunity</span>
          </h1>
          <p className="text-zinc-400 text-lg leading-relaxed">
            AI-powered portfolio audits, instant project scoping, and
            intelligent matching — all at sub-second speeds.
          </p>

          {/* Floating stats */}
          <div className="mt-12 grid grid-cols-3 gap-4">
            {[
              { value: "50ms", label: "AI Response" },
              { value: "10K+", label: "Freelancers" },
              { value: "98%", label: "Match Rate" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="glass-card p-4 text-center"
              >
                <div className="text-xl font-bold text-purple-400">
                  {stat.value}
                </div>
                <div className="text-xs text-zinc-500 mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel — Auth Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-zinc-950/80">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-10 justify-center">
            <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">TalentStage</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white">Welcome back</h2>
            <p className="text-zinc-400 mt-1">
              Enter your credentials to access your workspace.
            </p>
          </div>

          <AuthForm />

          <div className="mt-8 text-center">
            <Link
              href="/"
              className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              ← Back to Landing Page
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
