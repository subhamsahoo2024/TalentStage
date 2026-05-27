// ==============================================
// Onboarding Form — Dynamic Role-Based Fields
// ==============================================

"use client";

import { useState, useTransition } from "react";
import { completeOnboardingAction } from "@/app/actions/auth-actions";
import type { RoleSelection } from "@/types";
import { cn } from "@/lib/utils";
import {
  Loader2,
  User,
  Briefcase,
  Code2,
  ArrowRight,
  Sparkles,
  Building2,
  DollarSign,
  X,
} from "lucide-react";

interface OnboardingFormProps {
  userId: string;
}

const ROLE_OPTIONS: { value: RoleSelection; label: string; desc: string; icon: React.ReactNode }[] = [
  {
    value: "FREELANCER",
    label: "Freelancer",
    desc: "Showcase your work and bid on projects",
    icon: <Code2 className="w-5 h-5" />,
  },
  {
    value: "CLIENT",
    label: "Client",
    desc: "Post projects and hire top talent",
    icon: <Building2 className="w-5 h-5" />,
  },
  {
    value: "BOTH",
    label: "Both",
    desc: "Access freelancer and client features",
    icon: <Sparkles className="w-5 h-5" />,
  },
];

const SKILL_SUGGESTIONS = [
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "Python",
  "Figma",
  "UI/UX Design",
  "GraphQL",
  "AWS",
  "Docker",
  "PostgreSQL",
  "MongoDB",
  "Tailwind CSS",
  "Swift",
  "Rust",
  "Go",
];

export default function OnboardingForm({ userId }: OnboardingFormProps) {
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<RoleSelection | null>(null);
  const [bio, setBio] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const isFreelancer = role === "FREELANCER" || role === "BOTH";

  function addSkill(skill: string) {
    const trimmed = skill.trim();
    if (trimmed && !skills.includes(trimmed) && skills.length < 15) {
      setSkills([...skills, trimmed]);
      setSkillInput("");
    }
  }

  function removeSkill(skill: string) {
    setSkills(skills.filter((s) => s !== skill));
  }

  function handleNext() {
    if (step === 1) {
      if (!fullName.trim()) {
        setError("Please enter your full name.");
        return;
      }
      setError(null);
      setStep(2);
    } else if (step === 2) {
      if (!role) {
        setError("Please select a role.");
        return;
      }
      setError(null);
      if (isFreelancer) {
        setStep(3);
      } else {
        handleSubmit();
      }
    } else if (step === 3) {
      handleSubmit();
    }
  }

  function handleSubmit() {
    startTransition(async () => {
      try {
        await completeOnboardingAction(userId, {
          fullName: fullName.trim(),
          roleSelection: role!,
          bio: bio.trim() || undefined,
          hourlyRate: hourlyRate ? parseFloat(hourlyRate) : undefined,
          skills: skills.length > 0 ? skills : undefined,
        });
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      }
    });
  }

  return (
    <div className="space-y-8">
      {/* Step Indicator */}
      <div className="flex items-center gap-2 justify-center">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300",
                step === s
                  ? "bg-purple-600 text-white shadow-lg shadow-purple-600/30"
                  : step > s
                    ? "bg-purple-600/20 text-purple-400 border border-purple-500/30"
                    : "bg-zinc-800 text-zinc-500"
              )}
            >
              {s}
            </div>
            {s < 3 && (
              <div
                className={cn(
                  "w-12 h-0.5 rounded-full transition-all duration-300",
                  step > s ? "bg-purple-600/50" : "bg-zinc-800"
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Full Name */}
      {step === 1 && (
        <div className="space-y-6 animate-fade-in">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-white mb-1">
              What&apos;s your name?
            </h2>
            <p className="text-sm text-zinc-400">
              This will be displayed on your public profile.
            </p>
          </div>
          <div className="relative max-w-sm mx-auto">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full pl-10 pr-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
              autoFocus
            />
          </div>
        </div>
      )}

      {/* Step 2: Role Selection */}
      {step === 2 && (
        <div className="space-y-6 animate-fade-in">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-white mb-1">
              Choose your role
            </h2>
            <p className="text-sm text-zinc-400">
              You can always change this later.
            </p>
          </div>
          <div className="grid gap-3">
            {ROLE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setRole(option.value)}
                className={cn(
                  "flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 text-left",
                  role === option.value
                    ? "border-purple-500/50 bg-purple-600/10 shadow-lg shadow-purple-600/10"
                    : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900/60"
                )}
              >
                <div
                  className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center transition-colors",
                    role === option.value
                      ? "bg-purple-600 text-white"
                      : "bg-zinc-800 text-zinc-400"
                  )}
                >
                  {option.icon}
                </div>
                <div>
                  <div className="font-medium text-white">{option.label}</div>
                  <div className="text-sm text-zinc-400">{option.desc}</div>
                </div>
                {role === option.value && (
                  <div className="ml-auto w-5 h-5 rounded-full bg-purple-600 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-white" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Freelancer Details (conditional) */}
      {step === 3 && (
        <div className="space-y-6 animate-fade-in">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-white mb-1">
              Freelancer Details
            </h2>
            <p className="text-sm text-zinc-400">
              Help clients discover and evaluate your profile.
            </p>
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-300">
              Professional Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Brief description of your expertise and experience..."
              rows={3}
              className="w-full px-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all resize-none"
            />
          </div>

          {/* Hourly Rate */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-300">
              Hourly Rate (USD)
            </label>
            <div className="relative max-w-xs">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="number"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                placeholder="75"
                min={0}
                className="w-full pl-10 pr-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
              />
            </div>
          </div>

          {/* Skills */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-300">
              Skills
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill(skillInput);
                    }
                  }}
                  placeholder="Type a skill and press Enter"
                  className="w-full pl-10 pr-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                />
              </div>
            </div>

            {/* Selected Skills */}
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600/15 border border-purple-500/20 text-sm text-purple-300"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="hover:text-red-400 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Suggestions */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {SKILL_SUGGESTIONS.filter((s) => !skills.includes(s))
                .slice(0, 8)
                .map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => addSkill(skill)}
                    className="px-2.5 py-1 rounded-md bg-zinc-800/60 text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700/60 transition-all"
                  >
                    + {skill}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-fade-in">
          {error}
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center gap-3">
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="px-5 py-3 rounded-xl text-sm font-medium text-zinc-400 hover:text-zinc-200 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700 transition-all"
          >
            Back
          </button>
        )}
        <button
          type="button"
          onClick={handleNext}
          disabled={isPending}
          className={cn(
            "flex-1 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-200",
            "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/25",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving…
            </>
          ) : step === 3 || (step === 2 && !isFreelancer) ? (
            <>
              Complete Setup
              <Sparkles className="w-4 h-4" />
            </>
          ) : (
            <>
              Continue
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
