// ==============================================
// Proposal Submission Form
// ==============================================

"use client";

import { useState, useTransition } from "react";
import { submitProposalAction } from "@/app/actions/dashboard-actions";
import { cn } from "@/lib/utils";
import {
  Loader2,
  Send,
  CheckCircle2,
  DollarSign,
  Clock,
} from "lucide-react";

interface ProposalFormProps {
  jobId: string;
}

export default function ProposalForm({ jobId }: ProposalFormProps) {
  const [coverLetter, setCoverLetter] = useState("");
  const [bidAmount, setBidAmount] = useState("");
  const [estimatedDays, setEstimatedDays] = useState("");
  const [isPending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit() {
    if (!coverLetter.trim() || !bidAmount || !estimatedDays) {
      setError("Please fill in all fields.");
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        await submitProposalAction({
          jobId,
          coverLetter: coverLetter.trim(),
          bidAmount: parseFloat(bidAmount),
          estimatedDays: parseInt(estimatedDays),
        });
        setSubmitted(true);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : "Submission failed."
        );
      }
    });
  }

  if (submitted) {
    return (
      <div className="p-6 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-center animate-fade-in">
        <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
        <p className="text-sm text-emerald-400 font-medium">
          Proposal submitted successfully!
        </p>
        <p className="text-xs text-zinc-500 mt-1">
          The client will review your bid shortly.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-1.5">
          Cover Letter
        </label>
        <textarea
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
          placeholder="Explain why you're the best fit for this project…"
          rows={5}
          className="w-full px-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all resize-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1.5">
            <DollarSign className="w-3 h-3 inline mr-1" />
            Bid Amount (USD)
          </label>
          <input
            type="number"
            value={bidAmount}
            onChange={(e) => setBidAmount(e.target.value)}
            placeholder="2500"
            className="w-full px-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1.5">
            <Clock className="w-3 h-3 inline mr-1" />
            Estimated Days
          </label>
          <input
            type="number"
            value={estimatedDays}
            onChange={(e) => setEstimatedDays(e.target.value)}
            placeholder="14"
            className="w-full px-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
          />
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={isPending}
        className={cn(
          "px-6 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all",
          "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/25",
          "disabled:opacity-50 disabled:cursor-not-allowed"
        )}
      >
        {isPending ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Submitting…
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            Submit Proposal
          </>
        )}
      </button>
    </div>
  );
}
