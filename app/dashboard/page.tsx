// ==============================================
// Dashboard Overview — /dashboard (Freelancer Default)
// ==============================================

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import {
  TrendingUp,
  Clock,
  DollarSign,
  Star,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  FolderKanban,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";

export default async function DashboardOverviewPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth");

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });
  if (!profile) redirect("/auth/onboarding");

  // Fetch active contracts for this user
  const contracts = await prisma.contract.findMany({
    where: {
      OR: [
        { freelancerId: session.user.id },
        { clientId: session.user.id },
      ],
      status: "ACTIVE",
    },
    include: { job: true },
  });

  // Profile completeness calculation
  const fields = [
    { name: "Full Name", filled: !!profile.fullName },
    { name: "Bio", filled: !!profile.bio },
    { name: "Skills", filled: profile.skills.length > 0 },
    { name: "Hourly Rate", filled: !!profile.hourlyRate },
    { name: "Avatar", filled: !!profile.avatarUrl },
  ];
  const completedCount = fields.filter((f) => f.filled).length;
  const completenessPercent = Math.round((completedCount / fields.length) * 100);

  // Stats
  const totalEarnings = profile.walletBalance;
  const activeContracts = contracts.length;
  const verifiedSkills = profile.verifiedSkills.length;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          Welcome back, {profile.fullName.split(" ")[0]}
        </h1>
        <p className="text-zinc-400 mt-1">
          Here&apos;s an overview of your workspace.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Wallet Balance",
            value: formatCurrency(totalEarnings),
            icon: DollarSign,
            color: "text-emerald-400",
            bg: "bg-emerald-500/10",
          },
          {
            label: "Active Contracts",
            value: activeContracts.toString(),
            icon: FolderKanban,
            color: "text-purple-400",
            bg: "bg-purple-500/10",
          },
          {
            label: "Verified Skills",
            value: verifiedSkills.toString(),
            icon: Star,
            color: "text-amber-400",
            bg: "bg-amber-500/10",
          },
          {
            label: "Profile Score",
            value: `${completenessPercent}%`,
            icon: TrendingUp,
            color: "text-cyan-400",
            bg: "bg-cyan-500/10",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="glass-card p-5 hover:border-zinc-700 transition-all group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
                {stat.label}
              </span>
              <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center`}>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </div>
            </div>
            <div className="text-2xl font-bold text-white">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Profile Completeness */}
        <div className="lg:col-span-2 glass-card p-6">
          <h2 className="text-base font-semibold text-white mb-4">
            Profile Integrity
          </h2>
          <div className="flex items-center justify-center mb-6">
            {/* Radial Progress */}
            <div className="relative w-32 h-32">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  strokeWidth="8"
                  fill="none"
                  className="stroke-zinc-800"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                  className="stroke-purple-500"
                  strokeDasharray={`${(completenessPercent / 100) * 314} 314`}
                  style={{
                    transition: "stroke-dasharray 0.8s ease-out",
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold text-white">
                  {completenessPercent}%
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {fields.map((field) => (
              <div
                key={field.name}
                className="flex items-center gap-2 text-sm"
              >
                {field.filled ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-zinc-500 flex-shrink-0" />
                )}
                <span
                  className={
                    field.filled ? "text-zinc-300" : "text-zinc-500"
                  }
                >
                  {field.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Active Contracts Timeline */}
        <div className="lg:col-span-3 glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white">
              Active Contracts
            </h2>
            <Link
              href="/dashboard/projects"
              className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1 transition-colors"
            >
              View All <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>

          {contracts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Clock className="w-10 h-10 text-zinc-700 mb-3" />
              <p className="text-sm text-zinc-500">No active contracts yet.</p>
              <Link
                href="/projects"
                className="mt-3 text-xs text-purple-400 hover:text-purple-300 transition-colors"
              >
                Browse marketplace →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {contracts.slice(0, 5).map((contract) => {
                const milestones = (contract.milestones as Array<{
                  status: string;
                }>) || [];
                const completed = milestones.filter(
                  (m) => m.status === "APPROVED"
                ).length;
                const progress = milestones.length
                  ? Math.round((completed / milestones.length) * 100)
                  : 0;

                return (
                  <div
                    key={contract.id}
                    className="flex items-center gap-4 p-3 rounded-lg bg-zinc-900/40 border border-zinc-800/50 hover:border-zinc-700 transition-all"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-white truncate">
                        {contract.job.title}
                      </div>
                      <div className="text-xs text-zinc-500 mt-0.5">
                        {completed}/{milestones.length} milestones ·{" "}
                        {formatCurrency(contract.totalAmount)}
                      </div>
                    </div>
                    <div className="w-20">
                      <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-purple-500 transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="text-xs text-zinc-500 text-right mt-1">
                        {progress}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
