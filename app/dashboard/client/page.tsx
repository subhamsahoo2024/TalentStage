// ==============================================
// Client Dashboard — Enterprise Portal
// ==============================================

import Link from "next/link";
import {
  Users,
  FileText,
  TrendingUp,
  Clock,
  ArrowRight,
  Zap,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Client Dashboard — TalentStage",
};

export default async function ClientDashboard() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/auth");
  }

  // Mock data for now
  const stats = [
    {
      label: "Active Postings",
      value: "8",
      icon: FileText,
      color: "text-emerald-400",
    },
    {
      label: "Total Proposals",
      value: "24",
      icon: Users,
      color: "text-purple-400",
    },
    {
      label: "Spend This Month",
      value: "$12,450",
      icon: TrendingUp,
      color: "text-amber-400",
    },
    {
      label: "Avg Hire Time",
      value: "2.3d",
      icon: Clock,
      color: "text-cyan-400",
    },
  ];

  const activeHires = [
    {
      id: 1,
      title: "Build React Dashboard",
      freelancer: "Alice Chen",
      status: "In Progress",
      budget: "$2,500",
      daysLeft: 5,
    },
    {
      id: 2,
      title: "API Integration",
      freelancer: "Bob Kumar",
      status: "Completed",
      budget: "$1,800",
      daysLeft: 0,
    },
    {
      id: 3,
      title: "Database Optimization",
      freelancer: "Carol Lin",
      status: "In Review",
      budget: "$950",
      daysLeft: 2,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white">Enterprise Portal</h1>
          <p className="text-zinc-400 mt-1">
            Manage hiring, contracts, and talent
          </p>
        </div>
        <Link
          href="/dashboard/scoping"
          className="px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition flex items-center gap-2"
        >
          <Zap className="w-4 h-4" />
          Create Project
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const IconComponent = stat.icon;
          return (
            <div
              key={stat.label}
              className="p-6 rounded-xl bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700 transition"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold text-zinc-500 uppercase">
                  {stat.label}
                </span>
                <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center">
                  <IconComponent className={`w-5 h-5 ${stat.color}`} />
                </div>
              </div>
              <p className="text-3xl font-bold text-white">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Active Hires */}
        <div className="lg:col-span-2 p-8 rounded-xl bg-zinc-900/40 border border-zinc-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Active Hires</h2>
            <Link
              href="/dashboard/projects"
              className="text-emerald-400 hover:text-emerald-300 text-sm"
            >
              View All →
            </Link>
          </div>

          <div className="space-y-4">
            {activeHires.map((hire) => (
              <div
                key={hire.id}
                className="p-4 rounded-lg bg-zinc-800/50 border border-zinc-700 hover:border-zinc-600 transition group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-white group-hover:text-emerald-400 transition">
                      {hire.title}
                    </h3>
                    <p className="text-sm text-zinc-400 mt-1">
                      Freelancer: {hire.freelancer}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="block text-sm font-semibold text-emerald-400">
                      {hire.budget}
                    </span>
                    {hire.daysLeft > 0 && (
                      <span className="text-xs text-zinc-400">
                        {hire.daysLeft}d left
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                      hire.status === "In Progress"
                        ? "bg-cyan-600/30 text-cyan-300"
                        : hire.status === "In Review"
                          ? "bg-amber-600/30 text-amber-300"
                          : "bg-emerald-600/30 text-emerald-300"
                    }`}
                  >
                    {hire.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="p-8 rounded-xl bg-zinc-900/40 border border-zinc-800">
          <h2 className="text-xl font-bold text-white mb-6">Quick Actions</h2>

          <div className="space-y-3">
            <Link
              href="/dashboard/scoping"
              className="block p-4 rounded-lg bg-gradient-to-br from-emerald-600/20 to-emerald-600/5 border border-emerald-500/30 hover:border-emerald-500/50 transition text-emerald-300 hover:text-emerald-200 font-semibold"
            >
              Smart Scoping Studio
            </Link>
            <Link
              href="/dashboard/proposals"
              className="block p-4 rounded-lg bg-gradient-to-br from-cyan-600/20 to-cyan-600/5 border border-cyan-500/30 hover:border-cyan-500/50 transition text-cyan-300 hover:text-cyan-200 font-semibold"
            >
              Review Proposals
            </Link>
            <Link
              href="/dashboard/settings"
              className="block p-4 rounded-lg bg-gradient-to-br from-purple-600/20 to-purple-600/5 border border-purple-500/30 hover:border-purple-500/50 transition text-purple-300 hover:text-purple-200 font-semibold"
            >
              Manage Team
            </Link>
          </div>
        </div>
      </div>

      {/* Recommended Talent */}
      <div className="p-8 rounded-xl bg-zinc-900/40 border border-zinc-800">
        <h2 className="text-xl font-bold text-white mb-6">
          Recommended Talent
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              name: "Alice Chen",
              skills: ["React", "Node", "MongoDB"],
              rate: "$85/hr",
              rating: 4.9,
            },
            {
              name: "Bob Kumar",
              skills: ["Python", "Django", "PostgreSQL"],
              rate: "$95/hr",
              rating: 4.8,
            },
            {
              name: "Carol Lin",
              skills: ["UI/UX", "Figma", "React"],
              rate: "$75/hr",
              rating: 5.0,
            },
          ].map((talent) => (
            <div
              key={talent.name}
              className="p-4 rounded-lg bg-zinc-800/50 border border-zinc-700 hover:border-emerald-500/30 transition"
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 flex items-center justify-center text-xs font-bold text-zinc-950">
                  {talent.name.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">
                    {talent.name}
                  </p>
                  <p className="text-xs text-zinc-400">⭐ {talent.rating}</p>
                </div>
              </div>
              <div className="flex gap-1 flex-wrap mb-3">
                {talent.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2 py-1 rounded-full bg-zinc-900 text-xs text-zinc-300 border border-zinc-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
              <p className="text-sm font-semibold text-emerald-400 mb-3">
                {talent.rate}
              </p>
              <button className="w-full px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition">
                View Profile
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
