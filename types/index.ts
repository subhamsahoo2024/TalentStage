// ==============================================
// TalentStage — Shared TypeScript Interfaces
// ==============================================

export type RoleSelection = "FREELANCER" | "CLIENT" | "BOTH";

export type ContractStatus = "PENDING" | "ACTIVE" | "COMPLETED" | "CANCELLED";

export type MilestoneStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "PENDING_APPROVAL"
  | "APPROVED";

export type ProposalStatus = "PENDING" | "ACCEPTED" | "REJECTED";

// ---------- User & Profile ----------

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  roleSelection: RoleSelection;
  bio: string | null;
  hourlyRate: number | null;
  skills: string[];
  verifiedSkills: string[];
  avatarUrl: string | null;
  isPro: boolean;
  walletBalance: number;
  bookmarkedFreelancers: string[];
  onboardingComplete: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ---------- Job / Project ----------

export interface Job {
  id: string;
  clientId: string;
  title: string;
  description: string;
  skillsRequired: string[];
  budgetMin: number;
  budgetMax: number;
  timelineDays: number;
  status: "OPEN" | "IN_PROGRESS" | "CLOSED";
  createdAt: Date;
  updatedAt: Date;
}

// ---------- Proposal ----------

export interface Proposal {
  id: string;
  jobId: string;
  freelancerId: string;
  coverLetter: string;
  bidAmount: number;
  estimatedDays: number;
  status: ProposalStatus;
  aiScores: AIEvaluationScores | null;
  createdAt: Date;
}

export interface AIEvaluationScores {
  relevance: number;
  clarity: number;
  valueForMoney: number;
  summary: string;
}

// ---------- Contract & Milestones ----------

export interface Contract {
  id: string;
  jobId: string;
  clientId: string;
  freelancerId: string;
  totalAmount: number;
  status: ContractStatus;
  milestones: Milestone[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  amount: number;
  status: MilestoneStatus;
  deliverableUrl: string | null;
  dueDate: string | null;
}

// ---------- Messaging ----------

export interface Conversation {
  id: string;
  participantIds: string[];
  lastMessage: string | null;
  lastMessageAt: Date | null;
  createdAt: Date;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: Date;
}

// ---------- Groq AI Responses ----------

export interface PortfolioAuditResult {
  errors: {
    type: "CRITICAL" | "WARNING";
    message: string;
  }[];
}

export interface ScopedProject {
  title: string;
  description: string;
  skillsRequired: string[];
  recommendedBudgetMin: number;
  recommendedBudgetMax: number;
  timelineDays: number;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface ChatInsight {
  bullets: string[];
  agreements: string[];
}

// ---------- Ledger ----------

export interface LedgerEntry {
  milestoneId: string;
  milestoneTitle: string;
  contractId: string;
  grossAmount: number;
  platformFee: number;
  netPayout: number;
  completedAt: Date;
}
