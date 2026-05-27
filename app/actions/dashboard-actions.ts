// ==============================================
// Dashboard Server Actions — Data fetching & mutations
// ==============================================

"use server";

import { prisma } from "@/lib/prisma";
import { groq, MODELS } from "@/lib/groq";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type {
  PortfolioAuditResult,
  ScopedProject,
  QuizQuestion,
  AIEvaluationScores,
} from "@/types";

// ---------- Portfolio Auditor ----------

export async function auditPortfolioAction(
  bio: string,
  skills: string[],
  projectSummaries: string[]
) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const profileData = `
Bio: ${bio || "Not provided"}
Skills: ${skills.join(", ") || "None listed"}
Projects: ${projectSummaries.length > 0 ? projectSummaries.join("\n---\n") : "No projects listed"}
  `.trim();

  const response = await groq.chat.completions.create({
    model: MODELS.VERSATILE,
    messages: [
      {
        role: "system",
        content:
          'You are an elite code and copywriting auditor. Inspect this freelancer\'s data profile text. Return a strict JSON object mapping format: { "errors": [{ "type": "CRITICAL" | "WARNING", "message": "string justification text" }] }. Always return at least 3 items. Be specific and actionable.',
      },
      {
        role: "user",
        content: `Audit this freelancer profile:\n\n${profileData}`,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.3,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("No response from AI");

  return JSON.parse(content) as PortfolioAuditResult;
}

// ---------- AI Scoping Studio ----------

export async function scopeProjectAction(rawText: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const response = await groq.chat.completions.create({
    model: MODELS.INSTANT,
    messages: [
      {
        role: "system",
        content:
          'Parse the customer\'s vague business request. Output a valid, clean JSON object matching this schema exactly: { "title": "string", "description": "string markdown summary", "skillsRequired": ["string array"], "recommendedBudgetMin": number, "recommendedBudgetMax": number, "timelineDays": number }. Be realistic with budget and timeline estimates.',
      },
      {
        role: "user",
        content: rawText,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.4,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("No response from AI");

  return JSON.parse(content) as ScopedProject;
}

// ---------- Publish Job ----------

export async function publishJobAction(data: {
  title: string;
  description: string;
  skillsRequired: string[];
  budgetMin: number;
  budgetMax: number;
  timelineDays: number;
}) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const job = await prisma.job.create({
    data: {
      clientId: session.user.id,
      title: data.title,
      description: data.description,
      skillsRequired: data.skillsRequired,
      budgetMin: data.budgetMin,
      budgetMax: data.budgetMax,
      timelineDays: data.timelineDays,
    },
  });

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  return job;
}

// ---------- Submit Proposal ----------

export async function submitProposalAction(data: {
  jobId: string;
  coverLetter: string;
  bidAmount: number;
  estimatedDays: number;
}) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const proposal = await prisma.proposal.create({
    data: {
      jobId: data.jobId,
      freelancerId: session.user.id,
      coverLetter: data.coverLetter,
      bidAmount: data.bidAmount,
      estimatedDays: data.estimatedDays,
    },
  });

  revalidatePath("/dashboard/proposals");
  return proposal;
}

// ---------- Evaluate Proposal (AI Scoring) ----------

export async function evaluateProposalAction(
  proposalId: string,
  jobDescription: string,
  proposalText: string
) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const response = await groq.chat.completions.create({
    model: MODELS.VERSATILE,
    messages: [
      {
        role: "system",
        content:
          'Compare the job criteria against the freelancer proposal. Compute numerical scores (0-100) for three axes. Return strict JSON: { "relevance": number, "clarity": number, "valueForMoney": number, "summary": "2-sentence justification" }.',
      },
      {
        role: "user",
        content: `JOB REQUIREMENTS:\n${jobDescription}\n\nFREELANCER PROPOSAL:\n${proposalText}`,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.3,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("No response from AI");

  const scores = JSON.parse(content) as AIEvaluationScores;

  await prisma.proposal.update({
    where: { id: proposalId },
    data: { aiScores: scores },
  });

  revalidatePath("/dashboard/proposals");
  return scores;
}

// ---------- Generate Skill Quiz ----------

export async function generateSkillQuizAction(skill: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const response = await groq.chat.completions.create({
    model: MODELS.INSTANT,
    messages: [
      {
        role: "system",
        content: `Generate a 10-question multiple-choice technical quiz about "${skill}". Return strict JSON: { "questions": [{ "id": number, "question": "string", "options": ["4 options"], "correctAnswer": number (0-3 index) }] }. Make questions progressively harder. Cover real-world practical knowledge.`,
      },
      {
        role: "user",
        content: `Create a verification quiz for the skill: ${skill}`,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.5,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("No response from AI");

  const parsed = JSON.parse(content);
  return parsed.questions as QuizQuestion[];
}

// ---------- Verify Skill (Badge Stamp) ----------

export async function verifySkillAction(skill: string, score: number) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  if (score < 80) {
    return { success: false, message: "Score must be 80% or higher to earn verification." };
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });

  if (!profile) throw new Error("Profile not found");

  const badge = `Verified ${skill} Developer`;
  if (profile.verifiedSkills.includes(badge)) {
    return { success: true, message: "You already have this badge!" };
  }

  await prisma.profile.update({
    where: { userId: session.user.id },
    data: {
      verifiedSkills: {
        push: badge,
      },
    },
  });

  revalidatePath("/dashboard");
  return { success: true, message: `${badge} badge earned!` };
}

// ---------- Hire Freelancer (Create Contract) ----------

export async function hireFreelancerAction(data: {
  jobId: string;
  proposalId: string;
  freelancerId: string;
  totalAmount: number;
  milestones: {
    id: string;
    title: string;
    description: string;
    amount: number;
    status: string;
    deliverableUrl: string | null;
    dueDate: string | null;
  }[];
}) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  // Create contract
  const contract = await prisma.contract.create({
    data: {
      jobId: data.jobId,
      clientId: session.user.id,
      freelancerId: data.freelancerId,
      totalAmount: data.totalAmount,
      status: "ACTIVE",
      milestones: data.milestones,
    },
  });

  // Update proposal status
  await prisma.proposal.update({
    where: { id: data.proposalId },
    data: { status: "ACCEPTED" },
  });

  // Update job status
  await prisma.job.update({
    where: { id: data.jobId },
    data: { status: "IN_PROGRESS" },
  });

  revalidatePath("/dashboard");
  return contract;
}

// ---------- Approve Milestone & Release Escrow ----------

export async function approveMilestoneAction(
  contractId: string,
  milestoneId: string
) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
  });
  if (!contract) throw new Error("Contract not found");

  const milestones = contract.milestones as Array<{
    id: string;
    title: string;
    amount: number;
    status: string;
    [key: string]: unknown;
  }>;

  const milestoneIdx = milestones.findIndex((m) => m.id === milestoneId);
  if (milestoneIdx === -1) throw new Error("Milestone not found");

  // Update milestone status
  milestones[milestoneIdx].status = "APPROVED";

  // Calculate payout (10% platform fee)
  const grossAmount = milestones[milestoneIdx].amount;
  const platformFee = grossAmount * 0.1;
  const netPayout = grossAmount - platformFee;

  // Check if all milestones are approved
  const allApproved = milestones.every((m) => m.status === "APPROVED");

  // Update contract
  await prisma.contract.update({
    where: { id: contractId },
    data: {
      milestones: milestones,
      status: allApproved ? "COMPLETED" : "ACTIVE",
    },
  });

  // Credit freelancer wallet
  await prisma.profile.update({
    where: { userId: contract.freelancerId },
    data: {
      walletBalance: { increment: netPayout },
    },
  });

  revalidatePath("/dashboard");
  return { grossAmount, platformFee, netPayout };
}

// ---------- Update Profile ----------

export async function updateProfileAction(data: {
  fullName?: string;
  bio?: string;
  hourlyRate?: number;
  skills?: string[];
}) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  await prisma.profile.update({
    where: { userId: session.user.id },
    data: {
      ...(data.fullName && { fullName: data.fullName }),
      ...(data.bio !== undefined && { bio: data.bio }),
      ...(data.hourlyRate !== undefined && { hourlyRate: data.hourlyRate }),
      ...(data.skills && { skills: data.skills }),
    },
  });

  revalidatePath("/dashboard");
}

// ---------- Upgrade to Pro ----------

export async function upgradeToProAction() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  await prisma.profile.update({
    where: { userId: session.user.id },
    data: { isPro: true },
  });

  revalidatePath("/dashboard");
}

// ---------- Chat Insights ----------

export async function generateChatInsightsAction(messages: string[]) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const response = await groq.chat.completions.create({
    model: MODELS.INSTANT,
    messages: [
      {
        role: "system",
        content:
          'Analyze this conversation between a client and freelancer. Extract key points. Return strict JSON: { "bullets": ["string array of 3 key points"], "agreements": ["string array of any agreements reached"] }.',
      },
      {
        role: "user",
        content: messages.join("\n"),
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.3,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("No response from AI");

  return JSON.parse(content) as { bullets: string[]; agreements: string[] };
}
