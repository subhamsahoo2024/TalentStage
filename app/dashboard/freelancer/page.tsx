// ==============================================
// Freelancer Dashboard — Workspace Overview
// ==============================================

import Link from "next/link";
import {
  TrendingUp,
  DollarSign,
  Star,
  FolderKanban,
  ArrowRight,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Freelancer Dashboard — TalentStage",
};

export default async function FreelancerDashboard() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/auth");
  }

  // Mock data for now
  const stats = [
    {
      label: "Total Earnings",
      value: "$4,250",
      icon: DollarSign,
      color: "text-emerald-400",
    },
    {
      label: "Active Projects",
      value: "3",
      icon: FolderKanban,
      color: "text-purple-400",
    },
    {
      label: "Verified Skills",
      value: "5",
      icon: Star,
      color: "text-amber-400",
    },
    {
      label: "Success Rate",
      value: "98%",
      icon: TrendingUp,
      color: "text-cyan-400",
    },
  ];

  const recentProjects = [
    {
      id: 1,
      title: "Build React Dashboard",
      client: "TechCorp Inc",
      status: "In Progress",
      progress: 65,
      earnings: "$2,500",
    },
    {
      id: 2,
      title: "API Integration Project",
      client: "StartupXYZ",
      status: "Completed",
      progress: 100,
      earnings: "$1,800",
    },
    {
      id: 3,
      title: "Mobile App Design",
      client: "Design Studio",
      status: "Proposal Submitted",
      progress: 0,
      earnings: "$950",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white">Freelancer Console</h1>
          <p className="text-zinc-400 mt-1">
            Manage projects, skills, and earnings
          </p>
        </div>
        <Link
          href="/projects"
          className="px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition flex items-center gap-2"
        >
          Browse Projects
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
        {/* Recent Projects */}
        <div className="lg:col-span-2 p-8 rounded-xl bg-zinc-900/40 border border-zinc-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Recent Projects</h2>
            <Link
              href="/dashboard/projects"
              className="text-emerald-400 hover:text-emerald-300 text-sm"
            >
              View All →
            </Link>
          </div>

          <div className="space-y-4">
            {recentProjects.map((project) => (
              <div
                key={project.id}
                className="p-4 rounded-lg bg-zinc-800/50 border border-zinc-700 hover:border-zinc-600 transition group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-white group-hover:text-emerald-400 transition">
                      {project.title}
                    </h3>
                    <p className="text-sm text-zinc-400 mt-1">
                      {project.client}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-emerald-400">
                    {project.earnings}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 bg-zinc-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                  <span className="text-xs text-zinc-400">
                    {project.progress}%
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
              href="/dashboard/auditor"
              className="block p-4 rounded-lg bg-gradient-to-br from-emerald-600/20 to-emerald-600/5 border border-emerald-500/30 hover:border-emerald-500/50 transition text-emerald-300 hover:text-emerald-200 font-semibold"
            >
              Run Portfolio Audit
            </Link>
            <Link
              href="/dashboard/ledger"
              className="block p-4 rounded-lg bg-gradient-to-br from-cyan-600/20 to-cyan-600/5 border border-cyan-500/30 hover:border-cyan-500/50 transition text-cyan-300 hover:text-cyan-200 font-semibold"
            >
              View Ledger
            </Link>
            <Link
              href="/dashboard/settings"
              className="block p-4 rounded-lg bg-gradient-to-br from-purple-600/20 to-purple-600/5 border border-purple-500/30 hover:border-purple-500/50 transition text-purple-300 hover:text-purple-200 font-semibold"
            >
              Update Profile
            </Link>
          </div>
        </div>
      </div>

      {/* Pro Upgrade CTA */}
      <div className="p-8 rounded-xl bg-gradient-to-r from-emerald-600/20 to-cyan-600/20 border border-emerald-500/30">
        <h3 className="text-lg font-bold text-white mb-2">Upgrade to Pro</h3>
        <p className="text-zinc-300 text-sm mb-4">
          Get advanced discovery tools, priority support, and higher visibility
          on the marketplace.
        </p>
        <button className="px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition">
          Learn More
        </button>
      </div>
    </div>
  );
}
