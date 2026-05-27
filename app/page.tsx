// ==============================================
// Landing Page — / (Public)
// ==============================================

import Link from "next/link";
import {
  Zap,
  ArrowRight,
  Brain,
  Shield,
  Clock,
  Users,
  Code2,
  Briefcase,
  MessageSquare,
  Sparkles,
  TrendingUp,
  Award,
  Activity,
} from "lucide-react";

export const metadata = {
  title: "TalentStage — AI-Powered Freelance Marketplace",
  description:
    "The intelligent co-working ecosystem where creative professionals showcase work, communicate with clients, and lock down contracts powered by lightning-fast AI.",
};

// Simulated Groq telemetry stats
const TELEMETRY_STATS = [
  { label: "Model Latency", value: "47ms", icon: Clock, trend: "+2.3%" },
  { label: "Active Agents", value: "1,247", icon: Activity, trend: "+12%" },
  { label: "Tokens/sec", value: "892", icon: TrendingUp, trend: "+8.1%" },
  { label: "Uptime", value: "99.98%", icon: Shield, trend: "Stable" },
];

const FEATURES = [
  {
    icon: Brain,
    title: "AI Portfolio Auditor",
    description:
      "Get instant, actionable feedback on your portfolio from our Groq-powered analyzer. Fix gaps and win more contracts.",
    gradient: "from-purple-500 to-indigo-500",
  },
  {
    icon: Sparkles,
    title: "Smart Project Scoping",
    description:
      "Turn a single sentence into a complete project brief with milestones, budgets, and skill requirements — in milliseconds.",
    gradient: "from-indigo-500 to-cyan-500",
  },
  {
    icon: Award,
    title: "Skill Verification Wizard",
    description:
      "AI-generated technical quizzes that test real knowledge. Score 80%+ and earn a verified badge that boosts your visibility.",
    gradient: "from-cyan-500 to-emerald-500",
  },
  {
    icon: MessageSquare,
    title: "Polymorphic Inbox",
    description:
      "Real-time messaging with built-in AI summaries and one-click chat-to-contract milestone generation.",
    gradient: "from-emerald-500 to-amber-500",
  },
  {
    icon: Code2,
    title: "Bento Grid Portfolios",
    description:
      "Showcase projects with a beautiful, media-forward layout inspired by the best creative portfolio platforms.",
    gradient: "from-amber-500 to-rose-500",
  },
  {
    icon: Shield,
    title: "Sandbox Escrow",
    description:
      "Secure milestone-based payments with automated 10% platform fee deduction and transparent accounting ledgers.",
    gradient: "from-rose-500 to-purple-500",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      {/* ===== NAVBAR ===== */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800/50">
        <div className="container-main flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-600/20">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-white tracking-tight">
              TalentStage
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm text-zinc-400">
            <Link href="/projects" className="hover:text-white transition-colors">
              Marketplace
            </Link>
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#telemetry" className="hover:text-white transition-colors">
              AI Engine
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/auth"
              className="px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/auth"
              className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/25 transition-all duration-200 flex items-center gap-1.5"
            >
              Get Started
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* ===== HERO SECTION ===== */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Background gradient orbs */}
        <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute top-40 right-1/4 w-[400px] h-[400px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-cyan-500/8 rounded-full blur-[100px] pointer-events-none" />

        <div className="container-main relative z-10 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-600/10 border border-purple-500/20 text-sm text-purple-300 mb-8">
            <Activity className="w-3.5 h-3.5" />
            Powered by Groq LPU — Sub-50ms AI Inference
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight mb-6 tracking-tight">
            Where Elite Talent
            <br />
            <span className="gradient-text">Meets Opportunity</span>
          </h1>

          <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            AI-powered portfolio audits, instant project scoping, and
            intelligent matching. The freelance marketplace built for speed,
            clarity, and premium results.
          </p>

          <div className="flex items-center justify-center gap-4">
            <Link
              href="/auth"
              className="px-8 py-3.5 text-base font-semibold rounded-xl bg-purple-600 hover:bg-purple-500 text-white shadow-xl shadow-purple-600/30 transition-all duration-200 flex items-center gap-2 animate-pulse-glow"
            >
              <Zap className="w-4 h-4" />
              Start Building Free
            </Link>
            <Link
              href="/projects"
              className="px-8 py-3.5 text-base font-semibold rounded-xl bg-zinc-800/50 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 transition-all duration-200 flex items-center gap-2"
            >
              Browse Marketplace
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Trust bar */}
          <div className="mt-16 flex items-center justify-center gap-8 text-zinc-500 text-sm">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              10,000+ Freelancers
            </div>
            <div className="w-1 h-1 rounded-full bg-zinc-700" />
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              2,500+ Projects
            </div>
            <div className="w-1 h-1 rounded-full bg-zinc-700" />
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Enterprise Grade
            </div>
          </div>
        </div>
      </section>

      {/* ===== GROQ TELEMETRY SECTION ===== */}
      <section id="telemetry" className="py-20 border-t border-zinc-800/50">
        <div className="container-main">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">
              Live AI Engine Telemetry
            </h2>
            <p className="text-zinc-400 max-w-lg mx-auto">
              Real-time performance metrics from our Groq LPU inference
              infrastructure.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {TELEMETRY_STATS.map((stat) => (
              <div key={stat.label} className="glass-card p-6 text-center group hover:border-purple-500/30 transition-all duration-300">
                <stat.icon className="w-5 h-5 text-purple-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                <div className="text-2xl font-bold text-white mb-1">
                  {stat.value}
                </div>
                <div className="text-xs text-zinc-500 mb-2">{stat.label}</div>
                <div className="text-xs text-emerald-400 font-medium">
                  {stat.trend}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURES BENTO GRID ===== */}
      <section id="features" className="py-20 border-t border-zinc-800/50">
        <div className="container-main">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-white mb-3">
              Built for the Modern{" "}
              <span className="gradient-text">Gig Economy</span>
            </h2>
            <p className="text-zinc-400 max-w-lg mx-auto">
              Every feature designed to eliminate friction and accelerate
              the hiring workflow.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feature, idx) => (
              <div
                key={feature.title}
                className="glass-card p-6 group hover:border-zinc-700 transition-all duration-300"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg`}
                >
                  <feature.icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="py-20 border-t border-zinc-800/50">
        <div className="container-main text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Transform How You Work?
            </h2>
            <p className="text-zinc-400 text-lg mb-8">
              Join thousands of elite freelancers and forward-thinking
              clients already building on TalentStage.
            </p>
            <Link
              href="/auth"
              className="inline-flex items-center gap-2 px-8 py-4 text-base font-semibold rounded-xl bg-purple-600 hover:bg-purple-500 text-white shadow-xl shadow-purple-600/30 transition-all duration-200"
            >
              <Sparkles className="w-4 h-4" />
              Create Your Free Account
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="py-8 border-t border-zinc-800/50">
        <div className="container-main flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-zinc-500 text-sm">
            <div className="w-5 h-5 rounded bg-purple-600/20 flex items-center justify-center">
              <Zap className="w-3 h-3 text-purple-400" />
            </div>
            © 2026 TalentStage. All rights reserved.
          </div>
          <div className="flex items-center gap-6 text-sm text-zinc-500">
            <Link href="/projects" className="hover:text-zinc-300 transition-colors">
              Marketplace
            </Link>
            <Link href="/auth" className="hover:text-zinc-300 transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
