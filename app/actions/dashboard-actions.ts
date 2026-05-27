// ==============================================
// Dashboard Server Actions — Data fetching & mutations
// ==============================================

"use server";

import { getCollection } from "@/lib/mongodb";
import { groq, MODELS } from "@/lib/groq";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import type {
  PortfolioAuditResult,
  ProjectScopingOutput,
  QuizQuestion,
  AIEvaluationScores,
  UserProfile,
  Job,
  Proposal,
  Contract,
  Milestone,
} from "@/types";

// ---------- Portfolio Auditor ----------

export async function auditPortfolioAction(
  bio: string,
  skills: string[],
  projectSummaries: string[],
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

  const payload = JSON.parse(content) as {
    errors?: { type?: string; message?: string }[];
    warnings?: string[];
    suggestions?: string[];
    completenessScore?: number;
    missingDeployLinks?: boolean;
    missingProjects?: boolean;
  };

  const errorItems = Array.isArray(payload.errors) ? payload.errors : [];
  const warnings = Array.isArray(payload.warnings)
    ? payload.warnings
    : errorItems
        .filter((item) => item.type === "CRITICAL")
        .map((item) => item.message)
        .filter((item): item is string => Boolean(item));
  const suggestions = Array.isArray(payload.suggestions)
    ? payload.suggestions
    : errorItems
        .filter((item) => item.type === "WARNING")
        .map((item) => item.message)
        .filter((item): item is string => Boolean(item));

  return {
    warnings,
    suggestions,
    completenessScore: payload.completenessScore ?? 0,
    missingDeployLinks: payload.missingDeployLinks ?? false,
    missingProjects: payload.missingProjects ?? false,
  } satisfies PortfolioAuditResult;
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

  return JSON.parse(content) as ProjectScopingOutput;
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

  const jobsCollection = await getCollection<Job>("jobs");

  const job = {
    clientId: new ObjectId(session.user.id),
    title: data.title,
    description: data.description,
    skillsRequired: data.skillsRequired,
    budgetMin: data.budgetMin,
    budgetMax: data.budgetMax,
    timelineDays: data.timelineDays,
    status: "OPEN",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await jobsCollection.insertOne(job as any);

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  return { id: result.insertedId.toString(), ...job };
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

  const proposalsCollection = await getCollection<Proposal>("bids");

  const proposal = {
    jobId: new ObjectId(data.jobId),
    freelancerId: new ObjectId(session.user.id),
    coverLetter: data.coverLetter,
    bidAmount: data.bidAmount,
    estimatedDays: data.estimatedDays,
    status: "PENDING",
    aiScores: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await proposalsCollection.insertOne(proposal as any);

  revalidatePath("/dashboard/projects");
  return { id: result.insertedId.toString(), ...proposal };
}

// ---------- Evaluate Proposal (AI Scoring) ----------

export async function evaluateProposalAction(
  proposalId: string,
  jobDescription: string,
  proposalText: string,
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

  const proposalsCollection = await getCollection<Proposal>("bids");
  await proposalsCollection.updateOne(
    { _id: new ObjectId(proposalId) },
    { $set: { aiScores: scores, updatedAt: new Date() } },
  );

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
    return {
      success: false,
      message: "Score must be 80% or higher to earn verification.",
    };
  }

  const profilesCollection = await getCollection<UserProfile>("profiles");
  const profile = await profilesCollection.findOne({
    _id: new ObjectId(session.user.id),
  });

  if (!profile) throw new Error("Profile not found");

  const badge = `Verified ${skill} Developer`;
  if (profile.verifiedSkills?.includes(badge)) {
    return { success: true, message: "You already have this badge!" };
  }

  await profilesCollection.updateOne(
    { _id: new ObjectId(session.user.id) },
    {
      $push: { verifiedSkills: badge },
      $set: { updatedAt: new Date() },
    },
  );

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

  const contractsCollection = await getCollection<Contract>("contracts");
  const proposalsCollection = await getCollection<Proposal>("bids");
  const jobsCollection = await getCollection<Job>("jobs");

  // Create contract
  const contract = {
    jobId: new ObjectId(data.jobId),
    clientId: new ObjectId(session.user.id),
    freelancerId: new ObjectId(data.freelancerId),
    totalAmount: data.totalAmount,
    status: "ACTIVE",
    milestones: data.milestones,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const contractResult = await contractsCollection.insertOne(contract as any);

  // Update proposal status
  await proposalsCollection.updateOne(
    { _id: new ObjectId(data.proposalId) },
    { $set: { status: "ACCEPTED", updatedAt: new Date() } },
  );

  // Update job status
  await jobsCollection.updateOne(
    { _id: new ObjectId(data.jobId) },
    { $set: { status: "IN_PROGRESS", updatedAt: new Date() } },
  );

  revalidatePath("/dashboard");
  return { id: contractResult.insertedId.toString(), ...contract };
}

// ---------- Approve Milestone & Release Escrow ----------

export async function approveMilestoneAction(
  contractId: string,
  milestoneId: string,
) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const contractsCollection = await getCollection<Contract>("contracts");
  const profilesCollection = await getCollection<UserProfile>("profiles");

  const contract = await contractsCollection.findOne({
    _id: new ObjectId(contractId),
  });
  if (!contract) throw new Error("Contract not found");

  const milestones = contract.milestones as Milestone[];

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
  await contractsCollection.updateOne(
    { _id: new ObjectId(contractId) },
    {
      $set: {
        milestones: milestones,
        status: allApproved ? "COMPLETED" : "ACTIVE",
        updatedAt: new Date(),
      },
    },
  );

  // Credit freelancer wallet
  await profilesCollection.updateOne(
    { _id: new ObjectId(contract.freelancerId.toString()) },
    {
      $inc: { walletBalance: netPayout },
      $set: { updatedAt: new Date() },
    },
  );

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

  const profilesCollection = await getCollection<UserProfile>("profiles");

  const updateData: any = { updatedAt: new Date() };
  if (data.fullName) updateData.fullName = data.fullName;
  if (data.bio !== undefined) updateData.bio = data.bio;
  if (data.hourlyRate !== undefined) updateData.hourlyRate = data.hourlyRate;
  if (data.skills) updateData.skills = data.skills;

  await profilesCollection.updateOne(
    { _id: new ObjectId(session.user.id) },
    { $set: updateData },
  );

  revalidatePath("/dashboard");
}

// ---------- Upgrade to Pro ----------

export async function upgradeToProAction() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const profilesCollection = await getCollection<UserProfile>("profiles");

  await profilesCollection.updateOne(
    { _id: new ObjectId(session.user.id) },
    { $set: { isPro: true, updatedAt: new Date() } },
  );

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
