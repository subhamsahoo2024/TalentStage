// ==============================================
// Auth Form Component — Sign In / Sign Up Tabs
// ==============================================

"use client";

import { useState, useTransition } from "react";
import { signInAction, signUpAction } from "@/app/actions/auth-actions";
import { cn } from "@/lib/utils";
import { Loader2, Mail, Lock, Zap, ArrowRight } from "lucide-react";

type AuthMode = "signin" | "signup";

export default function AuthForm() {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        if (mode === "signup") {
          const password = formData.get("password") as string;
          const confirm = formData.get("confirmPassword") as string;
          if (password !== confirm) {
            setError("Passwords do not match.");
            return;
          }
          if (password.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
          }
          await signUpAction(formData);
        } else {
          await signInAction(formData);
        }
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Authentication failed.";
        // Auth.js wraps errors - extract the cause
        if (message.includes("CredentialsSignin")) {
          setError("Invalid email or password.");
        } else {
          setError(message);
        }
      }
    });
  }

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Tab Switcher */}
      <div className="flex rounded-xl bg-zinc-900/60 p-1 mb-8 border border-zinc-800">
        {(["signin", "signup"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setMode(tab);
              setError(null);
            }}
            className={cn(
              "flex-1 py-2.5 text-sm font-medium rounded-lg transition-all duration-200",
              mode === tab
                ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20"
                : "text-zinc-400 hover:text-zinc-200"
            )}
          >
            {tab === "signin" ? "Sign In" : "Create Account"}
          </button>
        ))}
      </div>

      {/* Form */}
      <form action={handleSubmit} className="space-y-5">
        {/* Email */}
        <div className="space-y-2">
          <label
            htmlFor="email"
            className="block text-sm font-medium text-zinc-300"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              className="w-full pl-10 pr-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-2">
          <label
            htmlFor="password"
            className="block text-sm font-medium text-zinc-300"
          >
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              id="password"
              name="password"
              type="password"
              required
              placeholder="••••••••"
              minLength={8}
              className="w-full pl-10 pr-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
            />
          </div>
        </div>

        {/* Confirm Password (signup only) */}
        {mode === "signup" && (
          <div className="space-y-2 animate-fade-in">
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-zinc-300"
            >
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                placeholder="••••••••"
                minLength={8}
                className="w-full pl-10 pr-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
              />
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-fade-in">
            {error}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isPending}
          className={cn(
            "w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-200",
            "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/25",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {mode === "signin" ? "Signing in…" : "Creating account…"}
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              {mode === "signin" ? "Sign In" : "Create Account"}
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Footer text */}
      <p className="mt-6 text-center text-xs text-zinc-500">
        {mode === "signin"
          ? "Don't have an account? Switch to Create Account above."
          : "Already have an account? Switch to Sign In above."}
      </p>
    </div>
  );
}
