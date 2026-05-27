// ==============================================
// Settings Client Component
// ==============================================

"use client";

import { useState, useTransition } from "react";
import { updateProfileAction, upgradeToProAction } from "@/app/actions/dashboard-actions";
import { cn } from "@/lib/utils";
import {
  User,
  Save,
  Loader2,
  Crown,
  X,
  CheckCircle2,
  Briefcase,
  DollarSign,
} from "lucide-react";

interface SettingsClientProps {
  fullName: string;
  bio: string;
  hourlyRate: number;
  skills: string[];
  isPro: boolean;
  email: string;
}

export default function SettingsClient({
  fullName: initialName,
  bio: initialBio,
  hourlyRate: initialRate,
  skills: initialSkills,
  isPro,
  email,
}: SettingsClientProps) {
  const [fullName, setFullName] = useState(initialName);
  const [bio, setBio] = useState(initialBio);
  const [hourlyRate, setHourlyRate] = useState(initialRate.toString());
  const [skills, setSkills] = useState(initialSkills);
  const [skillInput, setSkillInput] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  function handleSave() {
    startTransition(async () => {
      await updateProfileAction({
        fullName,
        bio,
        hourlyRate: parseFloat(hourlyRate) || 0,
        skills,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    });
  }

  function addSkill(skill: string) {
    const trimmed = skill.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setSkillInput("");
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Profile Section */}
      <div className="glass-card p-6 space-y-5">
        <h2 className="text-base font-semibold text-white flex items-center gap-2">
          <User className="w-4 h-4 text-purple-400" />
          Profile Information
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={email}
              disabled
              className="w-full px-4 py-2.5 bg-zinc-900/40 border border-zinc-800 rounded-xl text-zinc-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2.5 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full px-4 py-2.5 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Hourly Rate (USD)
            </label>
            <div className="relative max-w-xs">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="number"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Skills
            </label>
            <div className="flex gap-2 mb-2">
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
                  placeholder="Add a skill…"
                  className="w-full pl-10 pr-4 py-2.5 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600/15 border border-purple-500/20 text-sm text-purple-300"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => setSkills(skills.filter((s) => s !== skill))}
                    className="hover:text-red-400 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={isPending}
          className={cn(
            "px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all",
            "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/25",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving…
            </>
          ) : saved ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              Saved!
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Changes
            </>
          )}
        </button>
      </div>

      {/* Pro Upgrade */}
      <div className="glass-card p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center flex-shrink-0">
            <Crown className="w-5 h-5 text-amber-400" />
          </div>
          <div className="flex-1">
            <h2 className="text-base font-semibold text-white mb-1">
              {isPro ? "TalentStage Pro" : "Upgrade to Pro"}
            </h2>
            <p className="text-sm text-zinc-400 mb-4">
              {isPro
                ? "You have an active Pro subscription. Enjoy priority matching and unlimited AI audits."
                : "Unlock priority matching, unlimited AI portfolio audits, and reduced platform fees."}
            </p>
            {!isPro && (
              <button
                onClick={() => setShowCheckout(true)}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black transition-all shadow-lg shadow-amber-500/25"
              >
                <Crown className="w-4 h-4" />
                Upgrade to Pro — $29/mo
              </button>
            )}
            {isPro && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-sm text-amber-400">
                <CheckCircle2 className="w-4 h-4" />
                Active Pro Member
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Checkout Modal (inline simplified) */}
      {showCheckout && (
        <CheckoutModal
          onClose={() => setShowCheckout(false)}
          onSuccess={async () => {
            startTransition(async () => {
              await upgradeToProAction();
              setShowCheckout(false);
            });
          }}
        />
      )}
    </div>
  );
}

// Simple inline checkout modal
function CheckoutModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [cardNumber, setCardNumber] = useState("");
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);

  function handlePay() {
    if (cardNumber.replace(/\s/g, "").length < 16) return;
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setDone(true);
      setTimeout(() => onSuccess(), 800);
    }, 1500);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass-card p-8 w-full max-w-md mx-4 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold text-white mb-1">
          Sandbox Checkout
        </h2>
        <p className="text-sm text-zinc-400 mb-6">
          Simulated payment — no real charges.
        </p>

        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-400">TalentStage Pro</span>
              <span className="text-white font-semibold">$29.00/mo</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Card Number
            </label>
            <input
              type="text"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder="4242 4242 4242 4242"
              maxLength={19}
              className="w-full px-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                Expiry
              </label>
              <input
                type="text"
                placeholder="12/28"
                maxLength={5}
                className="w-full px-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                CVC
              </label>
              <input
                type="text"
                placeholder="123"
                maxLength={3}
                className="w-full px-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
              />
            </div>
          </div>

          <button
            onClick={handlePay}
            disabled={processing || done}
            className={cn(
              "w-full py-3.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all",
              done
                ? "bg-emerald-600 text-white"
                : "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/25",
              "disabled:opacity-70"
            )}
          >
            {processing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing Payment…
              </>
            ) : done ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Payment Successful!
              </>
            ) : (
              "Confirm Simulated Transaction"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
