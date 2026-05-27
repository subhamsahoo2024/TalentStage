// ==============================================
// Ledger Suite — /dashboard/ledger
// ==============================================

import { auth } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { redirect } from "next/navigation";
import { formatCurrency, calculatePlatformFee } from "@/lib/utils";
import { ObjectId } from "mongodb";
import type { UserProfile, Contract, Job } from "@/types";
import {
  Wallet,
  TrendingUp,
  ArrowDownRight,
  Receipt,
  DollarSign,
  BadgePercent,
} from "lucide-react";

export const metadata = {
  title: "Ledger — TalentStage Dashboard",
};

export default async function LedgerPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth");

  const profilesCollection = await getCollection<UserProfile>("profiles");
  const contractsCollection = await getCollection<Contract>("contracts");
  const jobsCollection = await getCollection<Job>("jobs");

  const userId = new ObjectId(session.user.id);
  const profile = await profilesCollection.findOne({ _id: userId });
  if (!profile) redirect("/auth/onboarding");

  // Get all completed contracts where user is freelancer
  const contracts = await contractsCollection
    .find({
      freelancerId: userId,
      status: { $in: ["ACTIVE", "COMPLETED"] },
    })
    .sort({ updatedAt: -1 })
    .toArray();

  // Build ledger entries from approved milestones
  const ledgerEntries: {
    contractTitle: string;
    milestoneTitle: string;
    grossAmount: number;
    platformFee: number;
    netPayout: number;
  }[] = [];

  let totalGross = 0;
  let totalFees = 0;
  let totalNet = 0;

  for (const contract of contracts) {
    // Fetch the job for this contract
    const job = await jobsCollection.findOne({ _id: contract.jobId });

    const milestones = (contract.milestones || []) as Array<{
      title: string;
      amount: number;
      status: string;
    }>;

    for (const ms of milestones) {
      if (ms.status === "APPROVED") {
        const { gross, fee, net } = calculatePlatformFee(ms.amount);
        ledgerEntries.push({
          contractTitle: job?.title || "Unknown Project",
          milestoneTitle: ms.title,
          grossAmount: gross,
          platformFee: fee,
          netPayout: net,
        });
        totalGross += gross;
        totalFees += fee;
        totalNet += net;
      }
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Accounting Ledger</h1>
        <p className="text-zinc-400 mt-1">
          Transparent financial tracking with 10% platform fee breakdown.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-emerald-400" />
            </div>
            <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
              Total Gross
            </span>
          </div>
          <div className="text-2xl font-bold text-white">
            {formatCurrency(totalGross)}
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <BadgePercent className="w-4 h-4 text-amber-400" />
            </div>
            <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
              Platform Fees (10%)
            </span>
          </div>
          <div className="text-2xl font-bold text-amber-400">
            -{formatCurrency(totalFees)}
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <Wallet className="w-4 h-4 text-purple-400" />
            </div>
            <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
              Net Available
            </span>
          </div>
          <div className="text-2xl font-bold text-purple-400">
            {formatCurrency(totalNet)}
          </div>
        </div>
      </div>

      {/* Wallet Balance */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
              Current Wallet Balance
            </p>
            <p className="text-3xl font-bold text-white">
              {formatCurrency(profile.walletBalance)}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-emerald-400" />
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div>
        <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <Receipt className="w-4 h-4 text-purple-400" />
          Transaction History
        </h2>

        {ledgerEntries.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <ArrowDownRight className="w-8 h-8 text-zinc-700 mx-auto mb-2" />
            <p className="text-sm text-zinc-500">
              No completed payouts yet. Complete milestones to start earning.
            </p>
          </div>
        ) : (
          <div className="glass-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800">
                  <th className="text-left p-4 text-xs font-medium text-zinc-500 uppercase tracking-wider">
                    Project
                  </th>
                  <th className="text-left p-4 text-xs font-medium text-zinc-500 uppercase tracking-wider">
                    Milestone
                  </th>
                  <th className="text-right p-4 text-xs font-medium text-zinc-500 uppercase tracking-wider">
                    Gross
                  </th>
                  <th className="text-right p-4 text-xs font-medium text-zinc-500 uppercase tracking-wider">
                    Fee (10%)
                  </th>
                  <th className="text-right p-4 text-xs font-medium text-zinc-500 uppercase tracking-wider">
                    Net Payout
                  </th>
                </tr>
              </thead>
              <tbody>
                {ledgerEntries.map((entry, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-zinc-800/50 hover:bg-zinc-900/50 transition-colors"
                  >
                    <td className="p-4 text-zinc-200 truncate max-w-[180px]">
                      {entry.contractTitle}
                    </td>
                    <td className="p-4 text-zinc-400">
                      {entry.milestoneTitle}
                    </td>
                    <td className="p-4 text-right text-zinc-300">
                      {formatCurrency(entry.grossAmount)}
                    </td>
                    <td className="p-4 text-right text-amber-400">
                      -{formatCurrency(entry.platformFee)}
                    </td>
                    <td className="p-4 text-right text-emerald-400 font-medium">
                      {formatCurrency(entry.netPayout)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-zinc-700">
                  <td
                    colSpan={2}
                    className="p-4 text-xs font-semibold text-zinc-400 uppercase"
                  >
                    Totals
                  </td>
                  <td className="p-4 text-right font-semibold text-zinc-200">
                    {formatCurrency(totalGross)}
                  </td>
                  <td className="p-4 text-right font-semibold text-amber-400">
                    -{formatCurrency(totalFees)}
                  </td>
                  <td className="p-4 text-right font-semibold text-emerald-400">
                    {formatCurrency(totalNet)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
