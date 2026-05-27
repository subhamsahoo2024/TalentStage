// ==============================================
// Proposals Hub — /dashboard/proposals (Client)
// ==============================================

import { auth } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { redirect } from "next/navigation";
import { formatCurrency } from "@/lib/utils";
import ProposalEvaluator from "@/components/proposal-evaluator";
import { ObjectId } from "mongodb";
import type { Job, Proposal } from "@/types";
import { FileText, Users, Clock } from "lucide-react";

export const metadata = {
  title: "Proposals — TalentStage Dashboard",
};

export default async function ProposalsPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth");

  // Get all jobs posted by this client
  const jobsCollection = await getCollection<Job>("jobs");
  const proposalsCollection = await getCollection<Proposal>("bids");

  const jobs = await jobsCollection
    .find({ clientId: new ObjectId(session.user.id) })
    .sort({ createdAt: -1 })
    .toArray();

  // For each job, get associated proposals
  const jobsWithProposals = await Promise.all(
    jobs.map(async (job) => {
      const proposals = await proposalsCollection
        .find({ jobId: job._id })
        .toArray();
      return { ...job, proposals };
    }),
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Proposals Hub</h1>
        <p className="text-zinc-400 mt-1">
          Review incoming proposals and use AI matching to find the best
          candidates.
        </p>
      </div>

      {jobsWithProposals.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <FileText className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
          <p className="text-sm text-zinc-500">
            No projects posted yet. Use the AI Scoping Studio to create one.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {jobsWithProposals.map((job) => (
            <div key={job._id?.toString()} className="glass-card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    {job.title}
                  </h2>
                  <div className="flex items-center gap-3 mt-1 text-xs text-zinc-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(job.deadline).toLocaleDateString()}
                    </span>
                    <span>Budget: {formatCurrency(job.budgetLimit)}</span>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                    job.status === "OPEN"
                      ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                      : job.status === "IN_PROGRESS"
                        ? "bg-purple-500/10 border border-purple-500/20 text-purple-400"
                        : "bg-zinc-800 text-zinc-500"
                  }`}
                >
                  {job.status}
                </span>
              </div>

              {/* Proposals list */}
              <div className="flex items-center gap-2 mb-3">
                <Users className="w-4 h-4 text-indigo-400" />
                <span className="text-sm text-zinc-300">
                  {job.proposals.length} Proposal
                  {job.proposals.length !== 1 ? "s" : ""}
                </span>
              </div>

              {job.proposals.length === 0 ? (
                <p className="text-xs text-zinc-500 pl-6">
                  No proposals received yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {job.proposals.map((proposal) => (
                    <ProposalEvaluator
                      key={proposal._id?.toString()}
                      proposalId={proposal._id?.toString() || ""}
                      freelancerId={proposal.freelancerId.toString()}
                      coverLetter={proposal.proposalText}
                      bidAmount={proposal.quotedPrice}
                      estimatedDays={proposal.completionDays}
                      status={proposal.status}
                      aiScores={{
                        relevance: proposal.aiRelevance,
                        clarity: proposal.aiClarity,
                        valueForMoney: proposal.aiValue,
                        summary: proposal.aiJustification,
                      }}
                      jobId={job._id?.toString() || ""}
                      jobDescription={job.description}
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
