// ==============================================
// Freelancer Projects Tab — /dashboard/projects
// ==============================================

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { formatCurrency } from "@/lib/utils";
import {
  FolderKanban,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileUp,
  ExternalLink,
} from "lucide-react";

export const metadata = {
  title: "Projects — TalentStage Dashboard",
};

export default async function ProjectsPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth");

  // Active contracts (as freelancer)
  const contracts = await prisma.contract.findMany({
    where: { freelancerId: session.user.id },
    include: { job: true },
    orderBy: { updatedAt: "desc" },
  });

  // Past proposals
  const proposals = await prisma.proposal.findMany({
    where: { freelancerId: session.user.id },
    include: { job: true },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const activeContracts = contracts.filter((c) => c.status === "ACTIVE");
  const completedContracts = contracts.filter((c) => c.status === "COMPLETED");

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Projects</h1>
        <p className="text-zinc-400 mt-1">
          Manage active contracts and track proposal history.
        </p>
      </div>

      {/* Active Contracts */}
      <div>
        <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <FolderKanban className="w-4 h-4 text-purple-400" />
          Active Contracts ({activeContracts.length})
        </h2>

        {activeContracts.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <Clock className="w-8 h-8 text-zinc-700 mx-auto mb-2" />
            <p className="text-sm text-zinc-500">No active contracts.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeContracts.map((contract) => {
              const milestones = (contract.milestones || []) as Array<{
                id: string;
                title: string;
                description: string;
                amount: number;
                status: string;
                deliverableUrl: string | null;
              }>;

              return (
                <div key={contract.id} className="glass-card p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        {contract.job.title}
                      </h3>
                      <p className="text-sm text-zinc-400 mt-0.5">
                        Total: {formatCurrency(contract.totalAmount)}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-400">
                      ACTIVE
                    </span>
                  </div>

                  {/* Milestones */}
                  <div className="space-y-2">
                    {milestones.map((ms, idx) => (
                      <div
                        key={ms.id || idx}
                        className="flex items-center gap-3 p-3 rounded-lg bg-zinc-900/50 border border-zinc-800/50"
                      >
                        {ms.status === "APPROVED" ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        ) : ms.status === "PENDING_APPROVAL" ? (
                          <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                        ) : (
                          <Clock className="w-4 h-4 text-zinc-500 flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <span className="text-sm text-zinc-200">
                            {ms.title}
                          </span>
                          <span className="text-xs text-zinc-500 ml-2">
                            {formatCurrency(ms.amount)}
                          </span>
                        </div>
                        <span className="text-xs text-zinc-500 capitalize">
                          {ms.status.replace("_", " ").toLowerCase()}
                        </span>
                        {ms.deliverableUrl && (
                          <a
                            href={ms.deliverableUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-purple-400 hover:text-purple-300"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Proposal History */}
      <div>
        <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <FileUp className="w-4 h-4 text-indigo-400" />
          Proposal History
        </h2>

        {proposals.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <FileUp className="w-8 h-8 text-zinc-700 mx-auto mb-2" />
            <p className="text-sm text-zinc-500">
              No proposals submitted yet.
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
                    Bid
                  </th>
                  <th className="text-left p-4 text-xs font-medium text-zinc-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left p-4 text-xs font-medium text-zinc-500 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {proposals.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-zinc-800/50 hover:bg-zinc-900/50 transition-colors"
                  >
                    <td className="p-4 text-zinc-200 truncate max-w-[200px]">
                      {p.job.title}
                    </td>
                    <td className="p-4 text-zinc-300">
                      {formatCurrency(p.bidAmount)}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium ${
                          p.status === "ACCEPTED"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : p.status === "REJECTED"
                              ? "bg-red-500/10 text-red-400"
                              : "bg-amber-500/10 text-amber-400"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="p-4 text-zinc-500">
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
