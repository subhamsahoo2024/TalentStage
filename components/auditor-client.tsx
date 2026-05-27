// ==============================================
// AI Auditor Client Component
// ==============================================

"use client";

import { useState, useTransition } from "react";
import { auditPortfolioAction } from "@/app/actions/dashboard-actions";
import type { PortfolioAuditResult } from "@/types";
import { cn } from "@/lib/utils";
import {
  Brain,
  Loader2,
  AlertTriangle,
  AlertCircle,
  Sparkles,
  Scan,
  CheckCircle2,
} from "lucide-react";

interface AuditorClientProps {
  bio: string;
  skills: string[];
}

export default function AuditorClient({ bio, skills }: AuditorClientProps) {
  const [result, setResult] = useState<PortfolioAuditResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function runAudit() {
    setError(null);
    startTransition(async () => {
      try {
        const audit = await auditPortfolioAction(bio, skills, []);
        setResult(audit);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : "Audit failed. Try again.",
        );
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Trigger Section */}
      <div className="glass-card p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-600/15 flex items-center justify-center flex-shrink-0">
            <Brain className="w-6 h-6 text-purple-400" />
          </div>
          <div className="flex-1">
            <h2 className="text-base font-semibold text-white mb-1">
              Groq Deep-Scan Engine
            </h2>
            <p className="text-sm text-zinc-400 mb-4">
              Our AI analyzer powered by{" "}
              <code className="text-purple-300 text-xs bg-purple-600/10 px-1.5 py-0.5 rounded">
                llama-3.3-70b-versatile
              </code>{" "}
              will scan your bio, skills, and project descriptions for
              optimization opportunities.
            </p>
            <button
              onClick={runAudit}
              disabled={isPending}
              className={cn(
                "px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all",
                "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/25",
                "disabled:opacity-50 disabled:cursor-not-allowed",
              )}
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Scanning Profile…
                </>
              ) : (
                <>
                  <Scan className="w-4 h-4" />
                  Execute Live Profile Deep-Scan
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-fade-in">
          {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-3 animate-fade-in">
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            Audit Results ({result.warnings.length +
              result.suggestions.length}{" "}
            items)
          </h3>

          {result.warnings.map((item, idx) => (
            <div
              key={`warning-${idx}`}
              className={cn(
                "flex items-start gap-3 p-4 rounded-xl border transition-all",
                "bg-red-500/5 border-red-500/20",
              )}
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <AlertTriangle className="w-4.5 h-4.5 text-red-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-red-400">
                  Critical
                </span>
                <p className="text-sm text-zinc-300 mt-0.5">{item}</p>
              </div>
            </div>
          ))}

          {result.suggestions.map((item, idx) => (
            <div
              key={`suggestion-${idx}`}
              className={cn(
                "flex items-start gap-3 p-4 rounded-xl border transition-all",
                "bg-amber-500/5 border-amber-500/20",
              )}
              style={{
                animationDelay: `${(result.warnings.length + idx) * 100}ms`,
              }}
            >
              <AlertCircle className="w-4.5 h-4.5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  Suggestion
                </span>
                <p className="text-sm text-zinc-300 mt-0.5">{item}</p>
              </div>
            </div>
          ))}

          <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20 text-sm text-emerald-400 mt-4">
            <CheckCircle2 className="w-4 h-4" />
            Audit complete. Address the items above to improve your profile
            visibility.
          </div>
        </div>
      )}
    </div>
  );
}
