// ==============================================
// AI Scoping Client Component
// ==============================================

"use client";

import { useState, useTransition } from "react";
import {
  scopeProjectAction,
  publishJobAction,
} from "@/app/actions/dashboard-actions";
import type { ProjectScopingOutput } from "@/types";
import { cn, formatCurrency } from "@/lib/utils";
import {
  Search,
  Loader2,
  Sparkles,
  Send,
  CheckCircle2,
  X,
  Clock,
  DollarSign,
  Code2,
  FileText,
} from "lucide-react";

export default function ScopingClient() {
  const [rawText, setRawText] = useState("");
  const [scoped, setScoped] = useState<ProjectScopingOutput | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isPublishing, startPublish] = useTransition();
  const [published, setPublished] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Editable form fields (post-AI)
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [timeline, setTimeline] = useState("");

  function handleAnalyze() {
    if (!rawText.trim()) return;
    setError(null);
    setPublished(false);
    startTransition(async () => {
      try {
        const result = await scopeProjectAction(rawText);
        setScoped(result);
        setTitle(result.title);
        setDescription(result.description);
        setSkills(result.skillTags);
        setBudgetMin(result.estimatedBudget.toString());
        setBudgetMax(result.estimatedBudget.toString());
        const totalDays = result.milestones.reduce(
          (sum, m) => sum + m.estimatedDays,
          0,
        );
        setTimeline(totalDays.toString());
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "AI scoping failed.");
      }
    });
  }

  function handlePublish() {
    startPublish(async () => {
      try {
        await publishJobAction({
          title,
          description,
          skillsRequired: skills,
          budgetMin: parseFloat(budgetMin) || 0,
          budgetMax: parseFloat(budgetMax) || 0,
          timelineDays: parseInt(timeline) || 30,
        });
        setPublished(true);
        setScoped(null);
        setRawText("");
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Publishing failed.");
      }
    });
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Input Terminal */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Search className="w-4 h-4 text-purple-400" />
          <span className="text-sm font-medium text-zinc-300">
            Natural Language Input
          </span>
          <span className="text-xs text-zinc-600 ml-auto">
            Powered by{" "}
            <code className="text-purple-300 bg-purple-600/10 px-1 rounded">
              llama-3.1-8b-instant
            </code>
          </span>
        </div>

        <textarea
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder='e.g. "I need a mobile food ordering application for a local bakery with user accounts, payment integration, and an admin panel"'
          rows={4}
          className="w-full px-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all resize-none mb-4"
        />

        <button
          onClick={handleAnalyze}
          disabled={isPending || !rawText.trim()}
          className={cn(
            "px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all",
            "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/25",
            "disabled:opacity-50 disabled:cursor-not-allowed",
          )}
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyzing Requirements…
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Analyze Requirements
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      {published && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4" />
          Project published successfully! It&apos;s now live on the marketplace.
        </div>
      )}

      {/* Auto-filled Form */}
      {scoped && (
        <div className="glass-card p-6 space-y-5 animate-fade-in">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-purple-400" />
            Generated Project Brief
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                Project Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-2.5 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                Required Skills
              </label>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600/15 border border-purple-500/20 text-sm text-purple-300"
                  >
                    <Code2 className="w-3 h-3" />
                    {skill}
                    <button
                      type="button"
                      onClick={() =>
                        setSkills(skills.filter((s) => s !== skill))
                      }
                      className="hover:text-red-400 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  <DollarSign className="w-3 h-3 inline mr-1" />
                  Budget Min
                </label>
                <input
                  type="number"
                  value={budgetMin}
                  onChange={(e) => setBudgetMin(e.target.value)}
                  className="w-full px-4 py-2.5 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  <DollarSign className="w-3 h-3 inline mr-1" />
                  Budget Max
                </label>
                <input
                  type="number"
                  value={budgetMax}
                  onChange={(e) => setBudgetMax(e.target.value)}
                  className="w-full px-4 py-2.5 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  <Clock className="w-3 h-3 inline mr-1" />
                  Timeline (days)
                </label>
                <input
                  type="number"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  className="w-full px-4 py-2.5 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handlePublish}
            disabled={isPublishing || !title.trim()}
            className={cn(
              "px-6 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all",
              "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/25",
              "disabled:opacity-50 disabled:cursor-not-allowed",
            )}
          >
            {isPublishing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Publishing…
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Publish Project
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
