// ==============================================
// Project Detail + Proposal Form — /projects/[id]
// ==============================================

import { getCollection } from "@/lib/mongodb";
import { auth } from "@/lib/auth";
import { notFound } from "next/navigation";
import { formatCurrency } from "@/lib/utils";
import ProposalForm from "@/components/proposal-form";
import Link from "next/link";
import { ObjectId } from "mongodb";
import type { Job } from "@/types";
import {
  Zap,
  ArrowLeft,
  Clock,
  DollarSign,
  Code2,
  Calendar,
} from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const jobsCollection = await getCollection<Job>("jobs");
  const job = await jobsCollection.findOne({ _id: new ObjectId(id) });
  return {
    title: job ? `${job.title} — TalentStage` : "Project Not Found",
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const jobsCollection = await getCollection<Job>("jobs");
  const job = await jobsCollection.findOne({ _id: new ObjectId(id) });
  if (!job) notFound();

  const session = await auth();
  const isLoggedIn = !!session?.user;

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
          <Link
            href="/projects"
            className="text-sm text-zinc-400 hover:text-white flex items-center gap-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Marketplace
          </Link>
        </div>
      </nav>

      <div className="container-main py-10 max-w-4xl">
        {/* Job Detail */}
        <div className="glass-card p-8 mb-8 animate-fade-in">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-white mb-2">
                {job.title}
              </h1>
              <div className="flex items-center gap-4 text-sm text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4" />
                  {formatCurrency(job.budgetLimit)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {new Date(job.deadline).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  {new Date(job.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
            <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-sm font-medium text-emerald-400">
              {job.status}
            </span>
          </div>

          <div className="prose prose-invert prose-sm max-w-none mb-6">
            <p className="text-zinc-300 whitespace-pre-wrap leading-relaxed">
              {job.description}
            </p>
          </div>

          {/* Skills */}
          <div className="flex flex-wrap gap-2">
            {job.skillsRequired.map((skill) => (
              <span
                key={skill}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600/10 border border-purple-500/20 text-sm text-purple-300"
              >
                <Code2 className="w-3 h-3" />
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Proposal Form */}
        {isLoggedIn ? (
          <div className="glass-card p-8 animate-fade-in">
            <h2 className="text-lg font-semibold text-white mb-4">
              Submit Your Proposal
            </h2>
            <ProposalForm jobId={job._id?.toString() || ""} />
          </div>
        ) : (
          <div className="glass-card p-8 text-center animate-fade-in">
            <p className="text-zinc-400 mb-4">
              Sign in to submit a proposal for this project.
            </p>
            <Link
              href="/auth"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold transition-all shadow-lg shadow-purple-600/25"
            >
              <Zap className="w-4 h-4" />
              Sign In to Apply
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
