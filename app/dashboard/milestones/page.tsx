// ==============================================
// Client Milestones — /dashboard/milestones
// ==============================================

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { formatCurrency } from "@/lib/utils";
import MilestoneApprover from "@/components/milestone-approver";
import {
  Milestone as MilestoneIcon,
  FolderKanban,
} from "lucide-react";

export const metadata = {
  title: "Active Milestones — TalentStage Dashboard",
};

export default async function MilestonesPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth");

  // Get all active contracts where this user is client
  const contracts = await prisma.contract.findMany({
    where: {
      clientId: session.user.id,
      status: "ACTIVE",
    },
    include: { job: true },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Active Milestones</h1>
        <p className="text-zinc-400 mt-1">
          Track deliverables, review submissions, and release escrow payments.
        </p>
      </div>

      {contracts.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <FolderKanban className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
          <p className="text-sm text-zinc-500">
            No active contracts. Hire a freelancer to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {contracts.map((contract) => {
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
                    <h2 className="text-base font-semibold text-white">
                      {contract.job.title}
                    </h2>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Total: {formatCurrency(contract.totalAmount)} · Contract #{contract.id.slice(-6)}
                    </p>
                  </div>
                  <MilestoneIcon className="w-5 h-5 text-purple-400" />
                </div>

                <div className="space-y-3">
                  {milestones.map((ms) => (
                    <MilestoneApprover
                      key={ms.id}
                      contractId={contract.id}
                      milestoneId={ms.id}
                      title={ms.title}
                      description={ms.description}
                      amount={ms.amount}
                      status={ms.status}
                      deliverableUrl={ms.deliverableUrl}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
