import { GeneratedGuide, Source, ResearchOutcome, Confidence } from "./types";

const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";
const KEY = process.env.GEMINI_API_KEY;

interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    groundingMetadata?: {
      groundingChunks?: Array<{ web?: { uri?: string; title?: string } }>;
    };
  }>;
  error?: { message?: string };
}

async function callGemini(body: unknown): Promise<GeminiResponse> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": KEY as string },
      body: JSON.stringify(body),
      cache: "no-store",
    }
  );
  const json = (await res.json()) as GeminiResponse;
  if (!res.ok) {
    throw new Error(json.error?.message || `Gemini API error ${res.status}`);
  }
  return json;
}

function textOf(r: GeminiResponse): string {
  const parts = r.candidates?.[0]?.content?.parts || [];
  return parts.map((p) => p.text || "").join("");
}

function sourcesOf(r: GeminiResponse): Source[] {
  const chunks = r.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const seen = new Set<string>();
  const out: Source[] = [];
  for (const c of chunks) {
    const uri = c.web?.uri;
    if (uri && !seen.has(uri)) {
      seen.add(uri);
      out.push({ title: c.web?.title || uri, url: uri });
    }
  }
  return out;
}

export const RESEARCH_PROMPT = (query: string) => `You are researching how a developer creates and gets approval for an OAuth app with a specific software provider, so they can let users connect that app to an AI agent.

The provider the user asked about: "${query}"
(If this looks like a website, identify the product behind it first.)

STEP 0. Decide whether this is a real product or service and whether it offers OAuth for third-party developers. Your reply MUST start with exactly one of these lines:
OUTCOME: FOUND (a real provider that supports OAuth for third-party apps)
OUTCOME: NO_OAUTH (a real provider, but you found no OAuth for third-party developers, e.g. only API keys)
OUTCOME: NOT_FOUND (you cannot find a real product by this name)
After that line, if the outcome is not FOUND, explain in two or three sentences what you found and stop. Do not invent a setup path.

If FOUND, using web search find the provider's OFFICIAL documentation and answer:
1. The full step-by-step path to register/create the OAuth app, as 5-8 numbered steps a developer follows in order. For EACH step give: the exact console or docs URL for that step (not a homepage), what to click or fill in, and the most common mistake at that step with its fix. This is the heart of the guide - be as concrete as the docs are.
2. Is any approval or review required before other users can connect? Is listing in a marketplace/app directory optional or required, and what does listing review involve?
3. How long do reviews take? Say who states the figure: the provider's docs, or developers writing in forums or blogs. If nobody states it, write "no figure stated".
4. Which scopes or permissions are self-serve versus gated behind approval or partner programmes?
5. Requirements before starting (accounts, domains, privacy policy pages, payments).
6. Gotchas: irreversible choices, things commonly done wrong, reasons for rejection.
7. What common changes later cost: adding scopes, changing the redirect URL, moving to a listed app, changing ownership of the app.
8. What an AI coding agent could realistically do for the developer and what needs the developer's own account, identity or payment.
9. Current access-limit and eligibility rules: user caps in development mode, who may apply for production or listing (individuals vs organisations, minimum usage or revenue requirements). These change over time - search for the current page, do not rely on memory, and quote the numbers exactly.
Open every official page you rely on (registration docs, scopes reference, review or listing policy, review timeline) - do not answer from memory or from search snippets alone.

Rules: prefer official sources over blogs. Put the source URL in brackets after every fact, and mark it [official] or [developer report]. The URL must be the page that actually states the fact - a console, dashboard or homepage URL is not evidence for a policy claim. Quote numbers exactly. If the docs do not state something, write "not stated". Never fill a gap with a guess.`;

const STR_ARR = { type: "ARRAY", items: { type: "STRING" } };
export const GUIDE_SCHEMA = {
  type: "OBJECT",
  properties: {
    outcome: { type: "STRING", enum: ["guide", "no_oauth", "not_found"] },
    explanation: { type: "STRING", description: "if outcome is not guide: what was found and why there is no guide" },
    name: { type: "STRING" },
    category: { type: "STRING" },
    tagline: { type: "STRING" },
    effort: { type: "INTEGER", description: "1-5, 1 = minutes no approval, 5 = months of process" },
    effortNote: { type: "STRING" },
    yourWork: { type: "STRING", description: "hands-on time, e.g. 'about 30 minutes'" },
    providerWait: { type: "STRING", description: "review wait, saying who states it" },
    approval: { type: "STRING", description: "one line: is approval needed and for what" },
    timeBasis: {
      type: "OBJECT",
      properties: {
        label: { type: "STRING", enum: ["Stated by provider", "Reported by developers", "Not stated by provider"] },
        url: { type: "STRING" },
        note: { type: "STRING" },
      },
      required: ["label", "url"],
    },
    shortVersion: STR_ARR,
    phases: {
      type: "OBJECT",
      properties: {
        now: STR_ARR,
        after: {
          type: "ARRAY",
          items: { type: "OBJECT", properties: { when: { type: "STRING" }, items: STR_ARR }, required: ["when", "items"] },
        },
        whileWaiting: STR_ARR,
      },
      required: ["now", "after", "whileWaiting"],
    },
    steps: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          title: { type: "STRING" },
          detail: { type: "STRING" },
          owner: { type: "STRING", description: "one of: agent, you, both" },
          url: { type: "STRING", description: "the exact console page or official docs page for this step, copied from the notes" },
          stuck: { type: "STRING", description: "the most common mistake at this step and its fix, one or two sentences, from the notes' gotchas" },
        },
        required: ["title", "detail", "owner"],
      },
    },
    requirements: STR_ARR,
    gotchas: STR_ARR,
    agentCan: STR_ARR,
    youMust: STR_ARR,
    blockers: {
      type: "ARRAY",
      items: { type: "OBJECT", properties: { symptom: { type: "STRING" }, fix: { type: "STRING" } }, required: ["symptom", "fix"] },
    },
    later: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          change: { type: "STRING" },
          cost: { type: "STRING" },
          confidence: { type: "STRING", enum: ["docs", "developers", "unsure"] },
          source: { type: "STRING" },
        },
        required: ["change", "cost", "confidence"],
      },
    },
    claims: {
      type: "ARRAY",
      description: "the load-bearing claims (approval needed, durations, prerequisites, gated scopes)",
      items: {
        type: "OBJECT",
        properties: {
          claim: { type: "STRING" },
          confidence: { type: "STRING", enum: ["docs", "developers", "unsure"], description: "docs = an official provider page says it; developers = only forums, blogs or developer posts say it; unsure = not stated or conflicting" },
          source: { type: "STRING", description: "the URL for that claim; empty if none" },
        },
        required: ["claim", "confidence"],
      },
    },
    uncertain: { ...STR_ARR, description: "things the research could not confirm" },
  },
  required: ["outcome", "explanation"],
};

export const now = () => new Date().toLocaleString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export function structurePrompt(notes: string): string {
  return `Turn the research notes below into JSON for a developer who wants to create and get approval for an OAuth app with this provider. Match the schema. Plain, practical tone.
Rules:
- Use only what the notes say. If something is "not stated", put it in "uncertain" and tag any related claim "unsure". Never invent durations, limits or steps.
- Every claim gets a confidence tag: "docs" only when the notes mark the source [official] AND the URL is the official docs page that states the claim - never a console, dashboard or homepage URL, and never a page the notes only mention without quoting the fact; "developers" when only [developer report] sources say it; otherwise "unsure". Copy the URL from the notes into "source".
- Every step gets "url": the console page or official docs page for that exact step, copied from the notes (empty string if the notes give none), and "stuck": the most common mistake at that step and its fix, taken from the notes' gotchas (empty string if none).
- Steps keep the notes' numbered order. Each step's "detail" is 1-3 concrete sentences: what to click, what to fill in, what to watch for - specific enough that a developer could follow it without opening the docs first.
- Include the current access-limit and eligibility rules (development-mode user caps, who may apply for production, organisation requirements) as claims with their sources.
- timeBasis: label "Stated by provider" only if an official page gives the time figure; "Reported by developers" if only developer posts do; "Not stated by provider" if nobody gives one. Put the URL in timeBasis.url (empty string if none).
- If the notes show this is not a real provider or has no OAuth for third-party developers, set outcome to not_found or no_oauth, explain, and leave the guide fields out.

RESEARCH NOTES:
${notes}`;
}

export function notFoundFlag(notes: string): "no_oauth" | "not_found" | null {
  const flag = notes.match(/OUTCOME:\s*(FOUND|NO_OAUTH|NOT_FOUND)/i)?.[1]?.toUpperCase();
  return flag === "NO_OAUTH" ? "no_oauth" : flag === "NOT_FOUND" ? "not_found" : null;
}

export function stripFlag(notes: string): string {
  return notes.replace(/OUTCOME:[^\n]*\n?/i, "").trim().slice(0, 900);
}

export type RawGuide = Partial<GeneratedGuide> & { outcome?: string; explanation?: string };

// Models sometimes return a single string where the schema asks for string[].
function strArr(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String).filter((s) => s.trim());
  if (typeof v === "string" && v.trim()) return [v.trim()];
  return [];
}

export function buildOutcome(
  raw: RawGuide,
  sources: Source[],
  base: { sources: Source[]; generatedAt: string; model: string },
  query: string
): ResearchOutcome {
  if (raw.outcome === "no_oauth" || raw.outcome === "not_found") {
    return { outcome: raw.outcome, explanation: raw.explanation || "No guide could be written.", ...base };
  }
  const steps = (raw.steps || []).map((s) => {
    // Structure models sometimes put the step's URL inside the detail text instead
    // of the url field. Recover it; the link checker drops anything dead.
    const detail = s.detail || "";
    const url =
      s.url && /^https?:\/\//.test(s.url)
        ? s.url
        : detail.match(/https?:\/\/[^\s)\]>"']+/)?.[0]?.replace(/[.,;]+$/, "") || "";
    return {
      ...s,
      url,
      owner: (s.owner === "agent" || s.owner === "you" || s.owner === "both" ? s.owner : "both") as "agent" | "you" | "both",
    };
  });
  // Never show a guide with no steps or no search sources behind it.
  if (steps.length === 0 || sources.length === 0) {
    return {
      outcome: "no_sources",
      explanation: "The agent could not find enough official documentation to write a guide it can stand behind, so it wrote none rather than guess.",
      ...base,
    };
  }
  const conf = (c: unknown): Confidence => (c === "docs" || c === "developers" ? c : "unsure");
  // A claim without a source link cannot be called documented.
  const claims = (raw.claims || []).map((c) => {
    const source = c.source && /^https?:\/\//.test(c.source) ? c.source : undefined;
    return { claim: c.claim, source, confidence: source ? conf(c.confidence) : "unsure" };
  });
  const tb = raw.timeBasis;
  const timeBasis = tb && tb.url && /^https?:\/\//.test(tb.url)
    ? { label: tb.label, url: tb.url, note: tb.note }
    : { label: "Not stated by provider" as const, url: "", note: tb?.note };
  const guide: GeneratedGuide = {
    name: raw.name || query,
    category: raw.category || "",
    tagline: raw.tagline || "",
    effort: Math.min(5, Math.max(1, Number(raw.effort) || 3)),
    effortNote: raw.effortNote || "",
    yourWork: raw.yourWork || "not stated",
    providerWait: raw.providerWait || "not stated",
    approval: raw.approval || "not stated",
    shortVersion: strArr(raw.shortVersion),
    steps,
    requirements: strArr(raw.requirements),
    gotchas: strArr(raw.gotchas),
    agentCan: strArr(raw.agentCan),
    youMust: strArr(raw.youMust),
    blockers: raw.blockers || [],
    uncertain: strArr(raw.uncertain),
    timeBasis,
    phases: raw.phases
      ? {
          now: strArr(raw.phases.now),
          after: Array.isArray(raw.phases.after) ? raw.phases.after : [],
          whileWaiting: strArr(raw.phases.whileWaiting),
        }
      : { now: [], after: [], whileWaiting: [] },
    later: (raw.later || []).map((l) => ({ ...l, confidence: l.source ? conf(l.confidence) : "unsure" })),
    claims,
  };
  return { outcome: "guide", guide, ...base };
}

export function hasGeminiKey(): boolean {
  return Boolean(KEY);
}

export async function researchGemini(query: string): Promise<ResearchOutcome> {
  const research = await callGemini({
    contents: [{ role: "user", parts: [{ text: RESEARCH_PROMPT(query) }] }],
    tools: [{ google_search: {} }],
    generationConfig: { temperature: 0.2 },
  });
  const notes = textOf(research);
  const sources = sourcesOf(research);
  if (!notes.trim()) throw new Error("The research phase returned no findings.");
  const base = { sources, generatedAt: now(), model: MODEL };
  const flag = notFoundFlag(notes);
  if (flag) return { outcome: flag, explanation: stripFlag(notes), ...base };

  const structured = await callGemini({
    contents: [{ role: "user", parts: [{ text: structurePrompt(notes) }] }],
    generationConfig: { responseMimeType: "application/json", responseSchema: GUIDE_SCHEMA, temperature: 0.1 },
  });
  let raw: RawGuide;
  try {
    raw = JSON.parse(textOf(structured));
  } catch {
    throw new Error("The agent returned malformed JSON. Try again.");
  }
  return buildOutcome(raw, sources, base, query);
}

// Generic JSON call (no search) for non-research generation, e.g. plans.
export async function callGeminiJSON(prompt: string): Promise<unknown> {
  const r = await callGemini({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
  });
  return JSON.parse(textOf(r) || "null");
}
