// ==============================================
// Milestone Approver Component
// ==============================================

"use client";

import { useState, useTransition } from "react";
import { approveMilestoneAction } from "@/app/actions/dashboard-actions";
import { cn, formatCurrency } from "@/lib/utils";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  ExternalLink,
  Unlock,
} from "lucide-react";

interface MilestoneApproverProps {
  contractId: string;
  milestoneId: string;
  title: string;
  description: string;
  amount: number;
  status: string;
  deliverableUrl: string | null;
}

export default function MilestoneApprover({
  contractId,
  milestoneId,
  title,
  description,
  amount,
  status: initialStatus,
  deliverableUrl,
}: MilestoneApproverProps) {
  const [status, setStatus] = useState(initialStatus);
  const [isPending, startTransition] = useTransition();
  const [payoutInfo, setPayoutInfo] = useState<{
    grossAmount: number;
    platformFee: number;
    netPayout: number;
  } | null>(null);

  function handleApprove() {
    startTransition(async () => {
      const result = await approveMilestoneAction(contractId, milestoneId);
      setStatus("APPROVED");
      setPayoutInfo(result);
    });
  }

  const statusIcon =
    status === "APPROVED" ? (
      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
    ) : status === "PENDING_APPROVAL" ? (
      <AlertCircle className="w-4 h-4 text-amber-400" />
    ) : (
      <Clock className="w-4 h-4 text-zinc-500" />
    );

  return (
    <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/50">
      <div className="flex items-start gap-3">
        <div className="mt-0.5">{statusIcon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-white">{title}</h3>
            <span className="text-sm font-semibold text-zinc-300">
              {formatCurrency(amount)}
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">{description}</p>

          {deliverableUrl && (
            <a
              href={deliverableUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mt-2 text-xs text-purple-400 hover:text-purple-300 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              View Deliverable
            </a>
          )}

          {/* Approve button */}
          {status !== "APPROVED" && (
            <button
              onClick={handleApprove}
              disabled={isPending}
              className={cn(
                "mt-3 px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all",
                "bg-emerald-600/15 border border-emerald-500/20 text-emerald-300 hover:bg-emerald-600/25",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            >
              {isPending ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Processing…
                </>
              ) : (
                <>
                  <Unlock className="w-3 h-3" />
                  Release Escrow
                </>
              )}
            </button>
          )}

          {/* Payout Info */}
          {payoutInfo && (
            <div className="mt-3 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/15 text-xs text-emerald-400 animate-fade-in">
              <div className="flex justify-between">
                <span>Gross:</span>
                <span>{formatCurrency(payoutInfo.grossAmount)}</span>
              </div>
              <div className="flex justify-between text-amber-400">
                <span>Platform Fee (10%):</span>
                <span>-{formatCurrency(payoutInfo.platformFee)}</span>
              </div>
              <div className="flex justify-between font-semibold border-t border-emerald-500/20 pt-1 mt-1">
                <span>Net to Freelancer:</span>
                <span>{formatCurrency(payoutInfo.netPayout)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
