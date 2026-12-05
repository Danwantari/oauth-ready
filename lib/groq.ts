import { Source, ResearchOutcome } from "./types";
import {
  RESEARCH_PROMPT, structurePrompt, notFoundFlag, stripFlag, buildOutcome, now, RawGuide,
} from "./gemini";

const KEY = process.env.GROQ_API_KEY;
const MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
const STRUCT_MODEL = process.env.GROQ_STRUCTURE_MODEL || "openai/gpt-oss-20b";
const URL = "https://api.groq.com/openai/v1/chat/completions";

export function hasGroqKey(): boolean {
  return Boolean(KEY);
}

interface ExecutedTool {
  type?: string;
  name?: string;
  search_results?: { results?: Array<{ url?: string; title?: string }> };
}
interface GroqResponse {
  choices?: Array<{ message?: { content?: string; executed_tools?: ExecutedTool[] } }>;
  error?: { message?: string };
}

async function callGroq(body: unknown, attempt = 0): Promise<GroqResponse> {
  const res = await fetch(URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const json = (await res.json()) as GroqResponse;
  if (res.status === 429 && attempt < 3) {
    // The free tier has a tokens-per-minute cap. Wait as long as Groq asks, then try again.
    const m = json.error?.message?.match(/try again in ([\d.]+)s/i);
    const wait = Math.min(45, (m ? parseFloat(m[1]) : 20) + 1);
    await new Promise((r) => setTimeout(r, wait * 1000));
    return callGroq(body, attempt + 1);
  }
  if (!res.ok) throw new Error(json.error?.message || `Groq API error ${res.status}`);
  return json;
}

// Citation markers like 【3†L131-L136】 are the search tool's internal pointers. Remove them from the text.
export function stripCitations(t: string): string {
  return t.replace(/【[^】]*】/g, "").replace(/[ \t]+\n/g, "\n").trim();
}

// Keep only pages the agent actually opened or that its own notes cite by URL.
// Plain search-result lists are dropped, because they include pages it never read.
export function pickSources(notes: string, tools: ExecutedTool[]): Source[] {
  const cited = new Set((notes.match(/https?:\/\/[^\s)\]>"']+/g) || []).map((u) => u.replace(/[.,;]+$/, "")));
  const out: Source[] = [];
  const seen = new Set<string>();
  for (const t of tools) {
    const opened = t.type === "browser.open" || t.name === "browser.open";
    for (const r of t.search_results?.results || []) {
      const u = r.url;
      if (!u || seen.has(u)) continue;
      if (opened || cited.has(u)) {
        seen.add(u);
        out.push({ title: r.title || new globalThis.URL(u).hostname, url: u });
      }
    }
  }
  for (const u of cited) {
    if (!seen.has(u)) {
      seen.add(u);
      let host = u;
      try { host = new globalThis.URL(u).hostname; } catch {}
      out.push({ title: host, url: u });
    }
  }
  return out;
}

export async function researchGroq(query: string): Promise<ResearchOutcome> {
  // Step 1: research with Groq's built-in browser search (server-side tool).
  const research = await callGroq({
    model: MODEL,
    reasoning_effort: "low",
    max_completion_tokens: 6000,
    tool_choice: "required",
    tools: [{ type: "browser_search" }],
    messages: [{ role: "user", content: RESEARCH_PROMPT(query) }],
  });
  const msg = research.choices?.[0]?.message;
  const notes = stripCitations(msg?.content || "");
  if (!notes) throw new Error("The research phase returned no findings.");
  const sources = pickSources(notes, msg?.executed_tools || []);
  const base = { sources, generatedAt: now(), model: MODEL };
  const flag = notFoundFlag(notes);
  if (flag) return { outcome: flag, explanation: stripFlag(notes), ...base };

  // Step 2: structure. Browser search cannot be combined with structured output, so this call has no tools.
  const shape = `Reply with one JSON object only. Fields: outcome ("guide" | "no_oauth" | "not_found"), explanation (string), name, category, tagline (strings), effort (integer 1-5), effortNote, yourWork, providerWait, approval (strings), timeBasis {label: "Stated by provider" | "Reported by developers" | "Not stated by provider", url, note}, shortVersion (string[]), phases {now: string[], after: [{when, items: string[]}], whileWaiting: string[]}, steps [{title, detail (2-3 sentences: exactly what to click and enter), owner: "agent" | "you" | "both", url (copy the exact URL the notes give for this step into this field; empty string only if the notes give none), stuck (the most common mistake at this step and its fix)}], requirements (string[]), gotchas (string[]), agentCan (string[]), youMust (string[]), blockers [{symptom, fix}], later [{change, cost, confidence: "docs" | "developers" | "unsure", source}], claims [{claim, confidence: "docs" | "developers" | "unsure", source}], uncertain (string[]).`;
  const structured = await callGroq({
    model: STRUCT_MODEL,
    reasoning_effort: "low",
    max_completion_tokens: 8000,
    temperature: 0.1,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: shape },
      { role: "user", content: structurePrompt(notes) },
    ],
  });
  let raw: RawGuide;
  try {
    raw = JSON.parse(structured.choices?.[0]?.message?.content || "");
  } catch {
    throw new Error("The agent returned malformed JSON. Try again.");
  }
  return buildOutcome(raw, sources, base, query);
}

// Generic JSON call (no tools) for non-research generation, e.g. plans.
export async function callGroqJSON(system: string, user: string): Promise<unknown> {
  const r = await callGroq({
    model: STRUCT_MODEL,
    reasoning_effort: "low",
    max_completion_tokens: 6000,
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
  });
  return JSON.parse(r.choices?.[0]?.message?.content || "null");
}
