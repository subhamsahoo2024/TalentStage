"use server";

// ==============================================
// AI Server Actions — Groq Integration Layer
// ==============================================
// Core backend transformations leveraging Groq LLM models
// for scoping, proposal evaluation, portfolio auditing, and quiz generation.

import { groq, MODELS } from "@/lib/groq";
import { getCollection } from "@/lib/mongodb";
import {
  ProjectScopingOutput,
  QuizQuestion,
  PortfolioAuditResult,
  Proposal,
} from "@/types";
import { ObjectId } from "mongodb";

// ==================== 1. SCOPE PROJECT ACTION ====================
/**
 * Transforms raw client text into a structured project brief with title,
 * description (Markdown), skill tags, budget estimation, and milestone breakdown.
 * Uses llama-3.1-8b-instant for fast turnaround.
 */
export async function scopeProjectAction(
  userRawInputText: string,
): Promise<ProjectScopingOutput> {
  if (!userRawInputText || userRawInputText.trim().length === 0) {
    throw new Error("Project description is required");
  }

  const systemPrompt = `You are an expert freelance project scoping assistant.
Convert the client's raw text description into a structured project specification.
The year is 2026. Provide realistic 2026 budget estimates.
Return a valid JSON object with this exact structure:
{
  "title": "Clear project title",
  "description": "Detailed markdown description with requirements and deliverables",
  "skillTags": ["skill1", "skill2", "skill3"],
  "estimatedBudget": 2500,
  "milestones": [
    { "title": "Phase 1 Title", "description": "Phase description", "estimatedDays": 7 },
    { "title": "Phase 2 Title", "description": "Phase description", "estimatedDays": 10 }
  ]
}`;

  const userPrompt = `Client Description:\n\n${userRawInputText}\n\nStructure this into a professional project brief with realistic 2026-era pricing.`;

  const response = await groq.chat.completions.create({
    model: MODELS.INSTANT,
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: userPrompt,
      },
    ],
    temperature: 0.7,
    max_tokens: 1500,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("Failed to generate project scope");
  }

  try {
    const parsed = JSON.parse(content);
    return {
      title: parsed.title || "Untitled Project",
      description: parsed.description || "",
      skillTags: Array.isArray(parsed.skillTags) ? parsed.skillTags : [],
      estimatedBudget: parseFloat(parsed.estimatedBudget) || 1500,
      milestones: Array.isArray(parsed.milestones)
        ? parsed.milestones.map((m: any) => ({
            title: m.title || "Milestone",
            description: m.description || "",
            estimatedDays: parseInt(m.estimatedDays) || 7,
          }))
        : [],
    };
  } catch (error) {
    console.error("JSON parse error in scopeProjectAction:", error);
    throw new Error("Failed to parse project scope response");
  }
}

// ==================== 2. EVALUATE PROPOSAL ACTION ====================
/**
 * Evaluates a freelancer proposal against job requirements using Groq.
 * Returns relevance, clarity, and value scores (0-100) plus AI justification.
 * Uses llama-3.3-70b-versatile for deep analysis.
 */
export async function evaluateProposalAction(
  jobDescription: string,
  proposalText: string,
): Promise<{
  relevanceScore: number;
  clarityScore: number;
  valueScore: number;
  aiJustification: string;
}> {
  if (!jobDescription || !proposalText) {
    throw new Error("Job description and proposal text are required");
  }

  const systemPrompt = `You are an expert proposal evaluator for freelance marketplaces.
Analyze the proposal against job requirements and provide structured scoring.
Return a valid JSON object with this exact structure:
{
  "relevanceScore": 85,
  "clarityScore": 90,
  "valueScore": 88,
  "aiJustification": "Summary of evaluation rationale"
}`;

  const userPrompt = `Job Posting:\n${jobDescription}\n\n---\n\nFreelancer Proposal:\n${proposalText}\n\nEvaluate this proposal on relevance to requirements, clarity of approach, and perceived value. Return scores 0-100.`;

  const response = await groq.chat.completions.create({
    model: MODELS.VERSATILE,
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: userPrompt,
      },
    ],
    temperature: 0.6,
    max_tokens: 800,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("Failed to evaluate proposal");
  }

  try {
    const parsed = JSON.parse(content);
    return {
      relevanceScore: Math.min(
        100,
        Math.max(0, parseInt(parsed.relevanceScore) || 70),
      ),
      clarityScore: Math.min(
        100,
        Math.max(0, parseInt(parsed.clarityScore) || 75),
      ),
      valueScore: Math.min(100, Math.max(0, parseInt(parsed.valueScore) || 72)),
      aiJustification:
        parsed.aiJustification || "Standard evaluation completed.",
    };
  } catch (error) {
    console.error("JSON parse error in evaluateProposalAction:", error);
    throw new Error("Failed to parse proposal evaluation");
  }
}

// ==================== 3. GENERATE SKILL QUIZ ACTION ====================
/**
 * Generates a 10-question technical MCQ test for a specific skill.
 * Returns structured quiz questions with correct answer indices.
 * Uses llama-3.1-8b-instant for fast generation.
 */
export async function generateSkillQuizAction(
  targetSkillTag: string,
): Promise<QuizQuestion[]> {
  if (!targetSkillTag || targetSkillTag.trim().length === 0) {
    throw new Error("Skill tag is required");
  }

  const systemPrompt = `You are an expert technical interviewer creating skill verification quizzes.
Generate 10 professional multiple-choice technical questions for the given skill.
Return a valid JSON object with this exact structure:
{
  "questions": [
    { "id": "q1", "question": "What is...", "options": ["opt1", "opt2", "opt3", "opt4"], "correctIndex": 0 },
    ...
  ]
}`;

  const userPrompt = `Create 10 intermediate-level multiple-choice technical questions to verify proficiency in: ${targetSkillTag}
Ensure questions are practical, relevant to real-world scenarios, and have exactly 4 options each.`;

  const response = await groq.chat.completions.create({
    model: MODELS.INSTANT,
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: userPrompt,
      },
    ],
    temperature: 0.5,
    max_tokens: 2000,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("Failed to generate quiz questions");
  }

  try {
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed.questions)) {
      throw new Error("Invalid quiz format");
    }

    return parsed.questions.slice(0, 10).map((q: any, idx: number) => ({
      id: q.id || `q${idx + 1}`,
      question: q.question || "",
      options: Array.isArray(q.options)
        ? q.options.slice(0, 4)
        : ["", "", "", ""],
      correctIndex: Math.min(3, Math.max(0, parseInt(q.correctIndex) || 0)),
    }));
  } catch (error) {
    console.error("JSON parse error in generateSkillQuizAction:", error);
    throw new Error("Failed to parse quiz questions");
  }
}

// ==================== 4. AUDIT PORTFOLIO ACTION ====================
/**
 * Analyzes a freelancer's bio and project portfolio for completeness and quality.
 * Returns warnings, suggestions, and an overall completeness score (0-100).
 * Uses llama-3.3-70b-versatile for comprehensive analysis.
 */
export async function auditPortfolioAction(
  freelancerBio: string,
  projectsJson: string,
): Promise<PortfolioAuditResult> {
  if (!freelancerBio || !projectsJson) {
    throw new Error("Bio and projects data are required");
  }

  const systemPrompt = `You are an expert portfolio analyst for freelance talent.
Audit a freelancer's profile for completeness, quality, and market readiness.
Return a valid JSON object with this exact structure:
{
  "warnings": ["critical_issue_1", "critical_issue_2"],
  "suggestions": ["improvement_1", "improvement_2"],
  "completenessScore": 72,
  "missingDeployLinks": false,
  "missingProjects": false
}`;

  const userPrompt = `Freelancer Bio:\n${freelancerBio}\n\nProjects:\n${projectsJson}\n\nProvide constructive audit feedback. Rate completeness 0-100. Flag missing deploy links and project gaps.`;

  const response = await groq.chat.completions.create({
    model: MODELS.VERSATILE,
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: userPrompt,
      },
    ],
    temperature: 0.7,
    max_tokens: 1000,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("Failed to audit portfolio");
  }

  try {
    const parsed = JSON.parse(content);
    return {
      warnings: Array.isArray(parsed.warnings)
        ? parsed.warnings.slice(0, 5)
        : [],
      suggestions: Array.isArray(parsed.suggestions)
        ? parsed.suggestions.slice(0, 5)
        : [],
      completenessScore: Math.min(
        100,
        Math.max(0, parseInt(parsed.completenessScore) || 50),
      ),
      missingDeployLinks: !!parsed.missingDeployLinks,
      missingProjects: !!parsed.missingProjects,
    };
  } catch (error) {
    console.error("JSON parse error in auditPortfolioAction:", error);
    throw new Error("Failed to parse portfolio audit");
  }
}

// ==================== 5. GENERATE CONVERSATION INSIGHTS ====================
/**
 * Analyzes a chat thread and generates summary bullets and contractual agreements.
 * Uses llama-3.1-8b-instant for fast chat processing.
 */
export async function generateChatInsightsAction(
  messageHistory: string[],
): Promise<{
  bullets: string[];
  agreements: string[];
}> {
  if (!Array.isArray(messageHistory) || messageHistory.length === 0) {
    throw new Error("Message history is required");
  }

  const systemPrompt = `You are a communication analyst for freelance contracts.
Summarize message thread key points and extract explicit or implicit agreements.
Return a valid JSON object with this exact structure:
{
  "bullets": ["key_point_1", "key_point_2"],
  "agreements": ["agreement_1", "agreement_2"]
}`;

  const conversationText = messageHistory.join("\n");
  const userPrompt = `Analyze this conversation thread:\n\n${conversationText}\n\nExtract 3-5 key discussion points and any agreements discussed.`;

  const response = await groq.chat.completions.create({
    model: MODELS.INSTANT,
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: userPrompt,
      },
    ],
    temperature: 0.6,
    max_tokens: 800,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("Failed to generate chat insights");
  }

  try {
    const parsed = JSON.parse(content);
    return {
      bullets: Array.isArray(parsed.bullets) ? parsed.bullets.slice(0, 5) : [],
      agreements: Array.isArray(parsed.agreements)
        ? parsed.agreements.slice(0, 3)
        : [],
    };
  } catch (error) {
    console.error("JSON parse error in generateChatInsightsAction:", error);
    throw new Error("Failed to parse chat insights");
  }
}

// ==================== 6. SKILL QUIZ SUBMISSION ====================
/**
 * Records quiz completion result and flags verified skill if passed (>= 80%).
 */
export async function submitSkillQuizAction(
  userId: string,
  skillName: string,
  answers: number[],
  questions: QuizQuestion[],
): Promise<{
  score: number;
  passed: boolean;
  message: string;
}> {
  if (
    !userId ||
    !skillName ||
    !Array.isArray(answers) ||
    !Array.isArray(questions)
  ) {
    throw new Error("Invalid quiz submission parameters");
  }

  // Calculate score
  let correctCount = 0;
  questions.forEach((q, idx) => {
    if (answers[idx] === q.correctIndex) {
      correctCount++;
    }
  });

  const score = Math.round((correctCount / questions.length) * 100);
  const passed = score >= 80;

  // If passed, add to verified skills
  if (passed) {
    try {
      const profilesCollection = await getCollection("profiles");
      await profilesCollection.updateOne(
        { _id: new ObjectId(userId) },
        {
          $addToSet: { verifiedSkills: skillName },
          $set: { updatedAt: new Date() },
        },
      );
    } catch (error) {
      console.error("Error updating verified skills:", error);
    }
  }

  return {
    score,
    passed,
    message: passed
      ? `Congratulations! You've verified your ${skillName} skills with a ${score}% score.`
      : `You scored ${score}%. Pass with 80% or higher to verify this skill.`,
  };
}
