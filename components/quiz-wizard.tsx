// ==============================================
// Interactive Quiz Wizard Overlay
// ==============================================

"use client";

import { useState, useTransition } from "react";
import {
  generateSkillQuizAction,
  verifySkillAction,
} from "@/app/actions/dashboard-actions";
import type { QuizQuestion } from "@/types";
import { cn } from "@/lib/utils";
import {
  Brain,
  Loader2,
  X,
  ChevronRight,
  Award,
  CheckCircle2,
  XCircle,
  Trophy,
  Sparkles,
} from "lucide-react";

interface QuizWizardProps {
  skill: string;
  onClose: () => void;
}

export default function QuizWizard({ skill, onClose }: QuizWizardProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [phase, setPhase] = useState<"loading" | "quiz" | "result">("loading");
  const [score, setScore] = useState(0);
  const [badgeResult, setBadgeResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [isGenerating, startGenerate] = useTransition();
  const [isVerifying, startVerify] = useTransition();

  // Generate quiz on mount
  useState(() => {
    startGenerate(async () => {
      try {
        const qs = await generateSkillQuizAction(skill);
        setQuestions(qs);
        setPhase("quiz");
      } catch {
        onClose();
      }
    });
  });

  function selectAnswer(questionId: string, answerIdx: number) {
    setAnswers((prev) => ({ ...prev, [questionId]: answerIdx }));
  }

  function handleNext() {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      // Calculate score
      let correct = 0;
      for (const q of questions) {
        if (answers[q.id] === q.correctIndex) correct++;
      }
      const pct = Math.round((correct / questions.length) * 100);
      setScore(pct);
      setPhase("result");

      // Attempt verification
      startVerify(async () => {
        const result = await verifySkillAction(skill, pct);
        setBadgeResult(result);
      });
    }
  }

  const currentQ = questions[currentIdx];
  const hasAnswered = currentQ ? answers[currentQ.id] !== undefined : false;

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950/95 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-2xl relative">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 text-zinc-400 hover:text-white transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Loading Phase */}
        {phase === "loading" && (
          <div className="glass-card p-12 text-center">
            <Brain className="w-12 h-12 text-purple-400 mx-auto mb-4 animate-pulse" />
            <h2 className="text-xl font-bold text-white mb-2">
              Generating {skill} Quiz…
            </h2>
            <p className="text-sm text-zinc-400">
              AI is crafting 10 technical questions for you.
            </p>
            <Loader2 className="w-6 h-6 text-purple-400 mx-auto mt-4 animate-spin" />
          </div>
        )}

        {/* Quiz Phase */}
        {phase === "quiz" && currentQ && (
          <div className="glass-card p-8">
            {/* Progress */}
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs text-zinc-500 uppercase tracking-wider">
                Question {currentIdx + 1} of {questions.length}
              </span>
              <div className="flex gap-1">
                {questions.map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "w-2 h-2 rounded-full transition-all",
                      i === currentIdx
                        ? "bg-purple-500 w-6"
                        : i < currentIdx
                          ? "bg-purple-500/40"
                          : "bg-zinc-700",
                    )}
                  />
                ))}
              </div>
            </div>

            {/* Question */}
            <h2 className="text-lg font-semibold text-white mb-6 leading-relaxed">
              {currentQ.question}
            </h2>

            {/* Options */}
            <div className="space-y-3 mb-8">
              {currentQ.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => selectAnswer(currentQ.id, idx)}
                  className={cn(
                    "w-full text-left p-4 rounded-xl border transition-all duration-200",
                    answers[currentQ.id] === idx
                      ? "border-purple-500/50 bg-purple-600/15 text-white"
                      : "border-zinc-800 bg-zinc-900/40 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-900/60",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0",
                        answers[currentQ.id] === idx
                          ? "bg-purple-600 text-white"
                          : "bg-zinc-800 text-zinc-400",
                      )}
                    >
                      {String.fromCharCode(65 + idx)}
                    </div>
                    <span className="text-sm">{option}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Next button */}
            <button
              onClick={handleNext}
              disabled={!hasAnswered}
              className={cn(
                "w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all",
                "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/25",
                "disabled:opacity-30 disabled:cursor-not-allowed",
              )}
            >
              {currentIdx === questions.length - 1 ? (
                <>
                  <Award className="w-4 h-4" />
                  Submit & Grade
                </>
              ) : (
                <>
                  Next Question
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}

        {/* Result Phase */}
        {phase === "result" && (
          <div className="glass-card p-8 text-center">
            {score >= 80 ? (
              <>
                <div className="w-20 h-20 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-4 animate-pulse-glow">
                  <Trophy className="w-10 h-10 text-emerald-400" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  Congratulations! 🎉
                </h2>
                <p className="text-4xl font-bold text-emerald-400 mb-2">
                  {score}%
                </p>
              </>
            ) : (
              <>
                <div className="w-20 h-20 rounded-full bg-red-500/15 flex items-center justify-center mx-auto mb-4">
                  <XCircle className="w-10 h-10 text-red-400" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  Keep Practicing
                </h2>
                <p className="text-4xl font-bold text-red-400 mb-2">{score}%</p>
              </>
            )}

            <p className="text-sm text-zinc-400 mb-6">
              {score >= 80
                ? `You've passed the ${skill} verification test!`
                : `You need 80% or higher to earn the ${skill} badge. Try again!`}
            </p>

            {badgeResult && (
              <div
                className={cn(
                  "p-4 rounded-xl text-sm mb-6 animate-fade-in",
                  badgeResult.success
                    ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                    : "bg-zinc-900 border border-zinc-800 text-zinc-400",
                )}
              >
                <div className="flex items-center gap-2 justify-center">
                  {badgeResult.success ? (
                    <Sparkles className="w-4 h-4" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  {badgeResult.message}
                </div>
              </div>
            )}

            {isVerifying && (
              <Loader2 className="w-5 h-5 text-purple-400 mx-auto animate-spin mb-4" />
            )}

            <button
              onClick={onClose}
              className="px-8 py-3 rounded-xl font-semibold text-sm bg-zinc-800 hover:bg-zinc-700 text-white transition-all"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
