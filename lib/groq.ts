// ==============================================
// Groq Cloud SDK Singleton
// ==============================================
// Single shared client for all AI inference calls.
// Models: llama-3.3-70b-versatile & llama-3.1-8b-instant

import Groq from "groq-sdk";

const globalForGroq = globalThis as unknown as {
  groq: Groq | undefined;
};

export const groq =
  globalForGroq.groq ??
  new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });

if (process.env.NODE_ENV !== "production") {
  globalForGroq.groq = groq;
  console.log("✓ Groq SDK: Initialized (llama-3.3-70b & llama-3.1-8b)");
}

// Model constants for consistent usage across server actions
export const MODELS = {
  /** Deep reasoning, portfolio audits, proposal evaluation */
  VERSATILE: "llama-3.3-70b-versatile" as const,
  /** Fast generation: quizzes, scoping, chat insights */
  INSTANT: "llama-3.1-8b-instant" as const,
};
