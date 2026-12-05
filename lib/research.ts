import { ResearchOutcome } from "./types";
import { hasGeminiKey, researchGemini } from "./gemini";
import { hasGroqKey, researchGroq } from "./groq";
import { verifyGuideLinks } from "./link-verify-guide";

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
  const outcome = provider() === "groq" ? await researchGroq(query) : await researchGemini(query);
  // Open every link the agent cited and drop/downgrade anything dead before showing it.
  return verifyGuideLinks(outcome);
}
