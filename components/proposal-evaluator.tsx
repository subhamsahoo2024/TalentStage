// ==============================================
// Proposal Evaluator Component
// ==============================================

"use client";

import { useState, useTransition } from "react";
import {
  evaluateProposalAction,
  hireFreelancerAction,
} from "@/app/actions/dashboard-actions";
import { cn, formatCurrency } from "@/lib/utils";
import {
  Brain,
  Loader2,
  Star,
  DollarSign,
  Clock,
  CheckCircle2,
  UserCheck,
} from "lucide-react";

interface ProposalEvaluatorProps {
  proposalId: string;
  freelancerId: string;
  coverLetter: string;
  bidAmount: number;
  estimatedDays: number;
  status: string;
  aiScores: {
    relevance: number;
    clarity: number;
    valueForMoney: number;
    summary: string;
  } | null;
  jobId: string;
  jobDescription: string;
}

export default function ProposalEvaluator({
  proposalId,
  freelancerId,
  coverLetter,
  bidAmount,
  estimatedDays,
  status,
  aiScores: initialScores,
  jobId,
  jobDescription,
}: ProposalEvaluatorProps) {
  const [scores, setScores] = useState(initialScores);
  const [isEvaluating, startEvaluate] = useTransition();
  const [isHiring, startHire] = useTransition();
  const [hired, setHired] = useState(status === "ACCEPTED");

  function handleEvaluate() {
    startEvaluate(async () => {
      const result = await evaluateProposalAction(
        proposalId,
        jobDescription,
        coverLetter
      );
      setScores(result);
    });
  }

  function handleHire() {
    startHire(async () => {
      await hireFreelancerAction({
        jobId,
        proposalId,
        freelancerId,
        totalAmount: bidAmount,
        milestones: [
          {
            id: crypto.randomUUID(),
            title: "Project Delivery",
            description: "Complete project as per specification",
            amount: bidAmount,
            status: "NOT_STARTED",
            deliverableUrl: null,
            dueDate: null,
          },
        ],
      });
      setHired(true);
    });
  }

  const avgScore = scores
    ? Math.round((scores.relevance + scores.clarity + scores.valueForMoney) / 3)
    : null;

  return (
    <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/50 hover:border-zinc-700 transition-all">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-zinc-200 line-clamp-2">{coverLetter}</p>
          <div className="flex items-center gap-4 mt-2 text-xs text-zinc-500">
            <span className="flex items-center gap-1">
              <DollarSign className="w-3 h-3" />
              {formatCurrency(bidAmount)}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {estimatedDays} days
            </span>
          </div>
        </div>

        {hired ? (
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-400 flex-shrink-0">
            <CheckCircle2 className="w-3 h-3" />
            Hired
          </span>
        ) : (
          <div className="flex items-center gap-2 flex-shrink-0">
            {!scores && (
              <button
                onClick={handleEvaluate}
                disabled={isEvaluating}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-purple-600/15 border border-purple-500/20 text-purple-300 hover:bg-purple-600/25 transition-all disabled:opacity-50 flex items-center gap-1.5"
              >
                {isEvaluating ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Brain className="w-3 h-3" />
                )}
                AI Evaluate
              </button>
            )}
            <button
              onClick={handleHire}
              disabled={isHiring}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600/15 border border-emerald-500/20 text-emerald-300 hover:bg-emerald-600/25 transition-all disabled:opacity-50 flex items-center gap-1.5"
            >
              {isHiring ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <UserCheck className="w-3 h-3" />
              )}
              Hire
            </button>
          </div>
        )}
      </div>

      {/* AI Scores */}
      {scores && (
        <div className="mt-3 pt-3 border-t border-zinc-800/50 animate-fade-in">
          <div className="grid grid-cols-4 gap-3 mb-2">
            {[
              { label: "Relevance", value: scores.relevance },
              { label: "Clarity", value: scores.clarity },
              { label: "Value", value: scores.valueForMoney },
              { label: "Average", value: avgScore! },
            ].map((axis) => (
              <div key={axis.label} className="text-center">
                <div
                  className={cn(
                    "text-lg font-bold",
                    axis.value >= 80
                      ? "text-emerald-400"
                      : axis.value >= 60
                        ? "text-amber-400"
                        : "text-red-400"
                  )}
                >
                  {axis.value}
                </div>
                <div className="text-xs text-zinc-500">{axis.label}</div>
              </div>
            ))}
          </div>
          <p className="text-xs text-zinc-400 italic flex items-start gap-1.5">
            <Star className="w-3 h-3 text-purple-400 flex-shrink-0 mt-0.5" />
            {scores.summary}
          </p>
        </div>
      )}
    </div>
  );
}
