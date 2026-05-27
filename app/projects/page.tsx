// ==============================================
// Public Marketplace — /projects
// ==============================================

import { getCollection } from "@/lib/mongodb";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";
import type { Job } from "@/types";
import {
  Zap,
  Search,
  Clock,
  DollarSign,
  Code2,
  ArrowRight,
  Briefcase,
} from "lucide-react";

export const metadata = {
  title: "Marketplace — TalentStage",
  description: "Browse open projects and find your next opportunity.",
};

export default async function MarketplacePage() {
  const jobsCollection = await getCollection<Job>("jobs");
  const jobs = await jobsCollection
    .find({ status: "OPEN" })
    .sort({ createdAt: -1 })
    .toArray();

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800/50">
        <div className="container-main flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-white tracking-tight">
              TalentStage
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/auth"
              className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-purple-600 hover:bg-purple-500 text-white transition-all"
            >
              Sign In
            </Link>
          </div>
        </div>
      </nav>

      <div className="container-main py-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Marketplace</h1>
          <p className="text-zinc-400">
            Browse open projects and submit your proposals.
          </p>
        </div>

        {/* Job Grid */}
        {jobs.length === 0 ? (
          <div className="glass-card p-16 text-center">
            <Briefcase className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
            <h2 className="text-lg font-semibold text-zinc-300 mb-1">
              No open projects yet
            </h2>
            <p className="text-sm text-zinc-500">
              Check back soon — new projects are posted daily.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jobs.map((job) => (
              <Link
                key={job._id?.toString()}
                href={`/projects/${job._id?.toString()}`}
                className="glass-card p-6 group hover:border-zinc-700 transition-all duration-200"
              >
                <h2 className="text-base font-semibold text-white mb-2 group-hover:text-purple-300 transition-colors">
                  {job.title}
                </h2>
                <p className="text-sm text-zinc-400 line-clamp-3 mb-4">
                  {job.description}
                </p>

                {/* Skills */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {job.skillsRequired.slice(0, 4).map((skill) => (
                    <span
                      key={skill}
                      className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-800/60 text-xs text-zinc-400"
                    >
                      <Code2 className="w-2.5 h-2.5" />
                      {skill}
                    </span>
                  ))}
                  {job.skillsRequired.length > 4 && (
                    <span className="px-2 py-0.5 rounded-md bg-zinc-800/60 text-xs text-zinc-500">
                      +{job.skillsRequired.length - 4}
                    </span>
                  )}
                </div>

                {/* Meta */}
                <div className="flex items-center justify-between pt-3 border-t border-zinc-800/50">
                  <div className="flex items-center gap-3 text-xs text-zinc-500">
                    <span className="flex items-center gap-1">
                      <DollarSign className="w-3 h-3" />
                      {formatCurrency(job.budgetLimit)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(job.deadline).toLocaleDateString()}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-600 group-hover:text-purple-400 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
