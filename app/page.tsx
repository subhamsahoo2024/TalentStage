// ==============================================
// Landing Page — / (Public)
// ==============================================
// Premium hero section with live telemetry data and features showcase.
// Dark-mode aesthetic with emerald accents. Year anchored to 2026.

import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Shield,
  Clock,
  Code2,
  MessageSquare,
  Sparkles,
  TrendingUp,
  Award,
  Zap,
} from "lucide-react";

export const metadata = {
  title: "TalentStage — AI-Powered Freelance Marketplace",
  description:
    "The intelligent co-working ecosystem where creative professionals showcase work, communicate with clients, and lock down contracts powered by lightning-fast AI.",
};

// Simulated Groq telemetry stats (realistic 2026 values)
const TELEMETRY_STATS = [
  {
    label: "Verified Talents Online",
    value: "5,464",
    icon: Award,
    change: "+342 today",
    changeType: "positive" as const,
  },
  {
    label: "Avg Latency",
    value: "242ms",
    icon: Clock,
    change: "-18ms this week",
    changeType: "positive" as const,
  },
  {
    label: "Contract Value Locked",
    value: "$12.4M",
    icon: TrendingUp,
    change: "+$1.2M",
    changeType: "positive" as const,
  },
  {
    label: "Platform Uptime",
    value: "99.97%",
    icon: Shield,
    change: "Stable",
    changeType: "neutral" as const,
  },
];

const FEATURES = [
  {
    icon: Brain,
    title: "AI Portfolio Auditor",
    description:
      "Get instant, actionable feedback on your portfolio from our Groq-powered analyzer. Fix gaps and win more contracts.",
  },
  {
    icon: Sparkles,
    title: "Smart Project Scoping",
    description:
      "Turn vague client descriptions into structured briefs with realistic budgets, timelines, and milestone breakdowns in seconds.",
  },
  {
    icon: Award,
    title: "Skill Verification Wizard",
    description:
      "AI-generated technical quizzes verify real expertise. Pass with 80%+ and earn a verified badge that boosts visibility.",
  },
  {
    icon: MessageSquare,
    title: "Polymorphic Inbox",
    description:
      "Real-time messaging with AI-powered summaries and one-click chat-to-contract milestone generation.",
  },
  {
    icon: Code2,
    title: "Dynamic Portfolios",
    description:
      "Showcase projects with beautiful, media-forward layouts. Upload deliverables directly to Vercel Blob Storage.",
  },
  {
    icon: Shield,
    title: "Secure Escrow Milestones",
    description:
      "Milestone-based payments with automatic 10% platform fee deduction and transparent, real-time accounting ledgers.",
  },
];

const STATS = [
  { number: "2,847", label: "Active Freelancers" },
  { number: "1,204", label: "Clients Hiring" },
  { number: "$847K", label: "Contracts This Month" },
  { number: "4.9/5", label: "Average Rating" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      {/* ===== HERO SECTION ===== */}
      <section className="relative pt-20 pb-16 px-6 overflow-hidden">
        {/* Background gradient orbs */}
        <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-cyan-600/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10">
          {/* Hero Headline */}
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight leading-tight">
              The Intelligent Stage for{" "}
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                Elite Creators
              </span>
            </h1>
            <p className="text-xl text-zinc-400 mb-8 max-w-2xl mx-auto leading-relaxed">
              AI-powered portfolio audits, instant project scoping, and
              intelligent matching — all at sub-second speeds. Built for
              freelancers and hiring clients in 2026.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/auth"
                className="px-8 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2"
              >
                Start for Free
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/projects"
                className="px-8 py-3 rounded-lg border border-zinc-700 hover:border-emerald-500/50 text-zinc-300 hover:text-emerald-400 font-semibold transition"
              >
                Browse Projects
              </Link>
            </div>
          </div>

          {/* TELEMETRY GRID */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-16">
            {TELEMETRY_STATS.map((stat) => {
              const IconComponent = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="p-6 rounded-xl bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700 transition"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-lg bg-emerald-600/20 flex items-center justify-center">
                      <IconComponent className="w-5 h-5 text-emerald-400" />
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        stat.changeType === "positive"
                          ? "text-emerald-400"
                          : "text-zinc-400"
                      }`}
                    >
                      {stat.change}
                    </span>
                  </div>
                  <p className="text-3xl font-bold text-white mb-1">
                    {stat.value}
                  </p>
                  <p className="text-sm text-zinc-400">{stat.label}</p>
                </div>
              );
            })}
          </div>

          {/* STATS ROW */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-12 border-y border-zinc-800">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl md:text-4xl font-bold text-emerald-400 mb-2">
                  {stat.number}
                </p>
                <p className="text-sm text-zinc-400">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURES SECTION ===== */}
      <section className="py-24 px-6 bg-gradient-to-b from-transparent to-zinc-900/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Core Features
            </h2>
            <p className="text-lg text-zinc-400">
              Everything you need to succeed in the modern gig economy
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature) => {
              const IconComponent = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="p-8 rounded-xl bg-zinc-900/40 border border-zinc-800 hover:border-emerald-500/30 transition group"
                >
                  <div className="w-12 h-12 rounded-lg bg-emerald-600/20 flex items-center justify-center mb-4 group-hover:bg-emerald-600/30 transition">
                    <IconComponent className="w-6 h-6 text-emerald-400" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== FOOTER CTA ===== */}
      <section className="py-16 px-6 border-t border-zinc-800 bg-gradient-to-b from-zinc-950 to-black">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to transform your freelance career?
          </h2>
          <p className="text-lg text-zinc-400 mb-8">
            Join thousands of elite creators and clients already using
            TalentStage.
          </p>
          <Link
            href="/auth"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-lg transition shadow-lg shadow-emerald-600/20"
          >
            Create Your Free Account
            <ArrowRight className="w-5 h-5" />
          </Link>
          <p className="text-xs text-zinc-500 mt-6">
            No credit card required • Instant account setup • Start bidding in
            minutes
          </p>
        </div>
      </section>
    </div>
  );
}
