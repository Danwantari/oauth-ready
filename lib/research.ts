import { ResearchOutcome } from "./types";
import { hasGeminiKey, researchGemini } from "./gemini";
import { hasGroqKey, researchGroq } from "./groq";

// RESEARCH_PROVIDER=groq|gemini picks one. Otherwise Groq is used if its key is set, then Gemini.
export function provider(): "groq" | "gemini" | null {
  const p = process.env.RESEARCH_PROVIDER;
  if (p === "groq" && hasGroqKey()) return "groq";
  if (p === "gemini" && hasGeminiKey()) return "gemini";
  if (hasGroqKey()) return "groq";
  if (hasGeminiKey()) return "gemini";
  return null;
}

export function hasKey(): boolean {
  return provider() !== null;
}

export async function researchApp(query: string): Promise<ResearchOutcome> {
  return provider() === "groq" ? researchGroq(query) : researchGemini(query);
}
