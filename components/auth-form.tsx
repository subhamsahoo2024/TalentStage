// ==============================================
// Auth Form Component — Sign In & Sign Up
// ==============================================
// Tabbed interface for credential-based auth.

"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader } from "lucide-react";

interface AuthFormProps {
  mode?: "signin" | "signup";
}

export default function AuthForm({ mode = "signin" }: AuthFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"signin" | "signup">(mode);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!email || !password) {
        setError("Email and password are required");
        setLoading(false);
        return;
      }

      const result = await signIn("credentials", {
        email,
        password,
        mode: activeTab,
        redirect: false,
      });

      if (!result?.ok) {
        setError(result?.error || "Authentication failed. Please try again.");
        setLoading(false);
        return;
      }

      // On successful signup, redirect to onboarding
      if (activeTab === "signup") {
        router.push("/auth/onboarding");
      } else {
        // On successful signin, redirect to dashboard
        router.push("/dashboard");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      {/* Tab Navigation */}
      <div className="flex gap-4 mb-8 border-b border-zinc-800">
        <button
          onClick={() => setActiveTab("signin")}
          className={`pb-3 px-1 font-medium transition ${
            activeTab === "signin"
              ? "text-emerald-400 border-b-2 border-emerald-400"
              : "text-zinc-400 hover:text-zinc-300"
          }`}
        >
          Sign In
        </button>
        <button
          onClick={() => setActiveTab("signup")}
          className={`pb-3 px-1 font-medium transition ${
            activeTab === "signup"
              ? "text-emerald-400 border-b-2 border-emerald-400"
              : "text-zinc-400 hover:text-zinc-300"
          }`}
        >
          Create Account
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Email Input */}
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-4 py-2.5 bg-zinc-900/50 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition"
            required
          />
        </div>

        {/* Password Input */}
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 bg-zinc-900/50 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-300 transition"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-3 rounded-lg bg-red-900/20 border border-red-700/30 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold transition flex items-center justify-center gap-2"
        >
          {loading && <Loader className="w-4 h-4 animate-spin" />}
          {activeTab === "signin" ? "Sign In" : "Create Account"}
        </button>
      </form>

      {/* Footer Note */}
      <p className="text-center text-xs text-zinc-500 mt-8">
        {activeTab === "signup"
          ? "By creating an account, you agree to our Terms of Service and Privacy Policy."
          : "Forgot your password? Contact support@talentstage.com"}
      </p>
    </div>
  );
}
