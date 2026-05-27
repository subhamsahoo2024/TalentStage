// ==============================================
// TalentStage — Shared TypeScript Interfaces
// ==============================================

import { ObjectId } from "mongodb";

export type RoleSelection = "FREELANCER" | "CLIENT" | "BOTH";

export type ContractStatus =
  | "ACTIVE"
  | "REVISION_PENDING"
  | "COMPLETED"
  | "DISPUTED";

export type MilestoneStatus =
  | "PENDING"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REVISION_PENDING"
  | "COMPLETED";

export type ProposalStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "ACCEPTED"
  | "REJECTED";

// ---------- User & Profile ----------

export interface UserProfile {
  _id?: ObjectId;
  email: string;
  hashedPassword: string;
  fullName: string;
  roleSelection: RoleSelection;
  bio: string;
  hourlyRate: number;
  skills: string[];
  verifiedSkills: string[]; // Only skills with verified quiz completion
  profilePictureUrl?: string;
  isPro: boolean;
  walletBalance: number;
  bookmarkedFreelancers?: string[];
  onboardingComplete: boolean;
  createdAt: Date;
  updatedAt: Date;

  // Freelancer-specific
  totalEarnings?: number;
  completedProjects?: number;
  averageRating?: number;

  // Client-specific
  companyName?: string;
  companyUrl?: string;
  bookmarkedTalentIds?: ObjectId[];

  // Both
  jobIds?: ObjectId[]; // Job postings if CLIENT
}

// ---------- Job / Project ----------

export interface Job {
  _id?: ObjectId;
  clientId: ObjectId;
  title: string;
  description: string;
  skillsRequired: string[];
  budgetType: "FIXED" | "HOURLY";
  budgetLimit: number;
  status: "OPEN" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  deadline: Date;
  createdAt: Date;
  updatedAt: Date;
}

// ---------- Proposal ----------

export interface Proposal {
  _id?: ObjectId;
  jobId: ObjectId;
  freelancerId: ObjectId;
  proposalText: string;
  quotedPrice: number;
  completionDays: number;
  status: ProposalStatus;
  aiRelevance: number; // 0-100
  aiClarity: number; // 0-100
  aiValue: number; // 0-100
  aiJustification: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AIEvaluationScores {
  relevance: number;
  clarity: number;
  valueForMoney: number;
  summary: string;
}

// ---------- Contract & Milestones ----------

export interface Milestone {
  id: string;
  stepIndex: number;
  title: string;
  description: string;
  amount: number;
  status: MilestoneStatus;
  deliverableUrl?: string | null;
  dueDate?: string | null;
  submittedAt?: Date;
  approvedAt?: Date;
}

export interface Contract {
  _id?: ObjectId;
  jobId: ObjectId;
  clientId: ObjectId;
  freelancerId: ObjectId;
  totalAmount: number;
  status: ContractStatus;
  milestones: Milestone[];
  escrowAmount: number;
  platformFeePercentage: number;
  createdAt: Date;
  updatedAt: Date;
}

// ---------- Messaging ----------

export interface MessageThread {
  _id?: ObjectId;
  participants: ObjectId[];
  contractId?: ObjectId;
  lastMessage?: string;
  lastMessageAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  _id?: ObjectId;
  threadId: ObjectId;
  senderId: ObjectId;
  recipientId: ObjectId;
  content: string;
  isSystemMessage: boolean;
  attachmentUrl?: string;
  createdAt: Date;
  readAt?: Date;
}

// ---------- Groq AI Responses ----------

export interface PortfolioAuditResult {
  warnings: string[];
  suggestions: string[];
  completenessScore: number; // 0-100
  missingDeployLinks: boolean;
  missingProjects: boolean;
}

export interface ProjectScopingOutput {
  title: string;
  description: string;
  skillTags: string[];
  estimatedBudget: number;
  milestones: {
    title: string;
    description: string;
    estimatedDays: number;
  }[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface SkillQuizResult {
  skillName: string;
  userId: ObjectId;
  score: number; // 0-100
  totalQuestions: number;
  correctAnswers: number;
  passed: boolean;
  completedAt: Date;
}

export interface ChatInsight {
  bullets: string[];
  agreements: string[];
}

// ---------- Ledger ----------

export interface LedgerEntry {
  _id?: ObjectId;
  freelancerId: ObjectId;
  type: "EARNING" | "WITHDRAWAL" | "PLATFORM_FEE" | "REFUND";
  amount: number;
  description: string;
  contractId?: ObjectId;
  milestoneIndex?: number;
  balanceAfter: number;
  createdAt: Date;
}
