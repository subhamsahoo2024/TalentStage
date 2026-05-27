// ==============================================
// Client Milestones — /dashboard/milestones
// ==============================================

import { auth } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { redirect } from "next/navigation";
import { formatCurrency } from "@/lib/utils";
import MilestoneApprover from "@/components/milestone-approver";
import { ObjectId } from "mongodb";
import type { Contract, Job, Milestone } from "@/types";
import { Milestone as MilestoneIcon, FolderKanban } from "lucide-react";

export const metadata = {
  title: "Active Milestones — TalentStage Dashboard",
};

export default async function MilestonesPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth");

  // Get all active contracts where this user is client
  const contractsCollection = await getCollection<Contract>("contracts");
  const jobsCollection = await getCollection<Job>("jobs");

  const userId = new ObjectId(session.user.id);
  const contracts = await contractsCollection
    .find({
      clientId: userId,
      status: "ACTIVE",
    })
    .sort({ updatedAt: -1 })
    .toArray();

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
            // Fetch the job for this contract
            const jobPromise = jobsCollection.findOne({ _id: contract.jobId });

            const milestones = (contract.milestones || []) as Milestone[];

            return (
              <div key={contract._id?.toString()} className="glass-card p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      Contract #{contract._id?.toString().slice(-6)}
                    </h2>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Total: {formatCurrency(contract.totalAmount)}
                    </p>
                  </div>
                  <MilestoneIcon className="w-5 h-5 text-purple-400" />
                </div>

                <div className="space-y-3">
                  {milestones.map((ms) => (
                    <MilestoneApprover
                      key={ms.id}
                      contractId={contract._id?.toString() || ""}
                      milestoneId={ms.id}
                      title={ms.title}
                      description={ms.description}
                      amount={ms.amount}
                      status={ms.status}
                      deliverableUrl={ms.deliverableUrl || null}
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
