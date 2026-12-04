import { GeneratedGuide, Source } from "./types";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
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

const RESEARCH_PROMPT = (query: string) => `You are researching how a developer creates and gets approval for an OAuth app with a specific software provider, so they can let users connect that app to an AI agent.

The provider the user asked about: "${query}"
(If this looks like a website, identify the product behind it first.)

Using web search, find the provider's OFFICIAL documentation and answer these questions, preferring official sources over blogs:
1. Where and how do you register/create an OAuth app or developer app? Exact console and path.
2. Is any approval or review required before other users can connect? Is listing in a marketplace/app directory optional or required, and what does listing review involve?
3. How long do reviews take, per the official docs? Any prerequisites (number of users/workspaces, demo videos, test accounts, security assessments)?
4. Which scopes or permissions are self-serve versus gated behind approval or partner programmes?
5. Requirements before starting (accounts, domains, privacy policy pages, payments).
6. Gotchas: irreversible choices, things commonly done wrong, reasons for rejection.
7. What parts of the setup could an AI coding agent realistically do for the developer, and which parts require the developer's own account, identity or payment?

Be precise. Quote numbers and durations from the docs. If the docs do not state something, say "not stated in the docs" instead of guessing. Finish with a list of the official source URLs you actually used.`;

const GUIDE_SCHEMA = {
  type: "OBJECT",
  properties: {
    name: { type: "STRING" },
    category: { type: "STRING" },
    tagline: { type: "STRING" },
    effort: { type: "INTEGER", description: "1-5, 1 = minutes no approval, 5 = months of process" },
    effortNote: { type: "STRING" },
    yourWork: { type: "STRING", description: "hands-on time estimate, e.g. 'about 30 minutes'" },
    providerWait: { type: "STRING", description: "review/wait time per the official docs" },
    approval: { type: "STRING", description: "one line: is approval needed and for what" },
    shortVersion: { type: "ARRAY", items: { type: "STRING" } },
    steps: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          title: { type: "STRING" },
          detail: { type: "STRING" },
          owner: { type: "STRING", description: "one of: agent, you, both" },
        },
        required: ["title", "detail", "owner"],
      },
    },
    requirements: { type: "ARRAY", items: { type: "STRING" } },
    gotchas: { type: "ARRAY", items: { type: "STRING" } },
    agentCan: { type: "ARRAY", items: { type: "STRING" } },
    youMust: { type: "ARRAY", items: { type: "STRING" } },
    blockers: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          symptom: { type: "STRING" },
          fix: { type: "STRING" },
        },
        required: ["symptom", "fix"],
      },
    },
    uncertain: {
      type: "ARRAY",
      items: { type: "STRING" },
      description: "claims the research could not confirm from official sources",
    },
  },
  required: [
    "name", "category", "tagline", "effort", "effortNote", "yourWork", "providerWait",
    "approval", "shortVersion", "steps", "requirements", "gotchas", "agentCan",
    "youMust", "blockers", "uncertain",
  ],
};

export interface ResearchResult {
  guide: GeneratedGuide;
  sources: Source[];
  generatedAt: string;
  model: string;
}

export function hasKey(): boolean {
  return Boolean(KEY);
}

export async function researchApp(query: string): Promise<ResearchResult> {
  // Phase 1: grounded web research
  const research = await callGemini({
    contents: [{ role: "user", parts: [{ text: RESEARCH_PROMPT(query) }] }],
    tools: [{ google_search: {} }],
    generationConfig: { temperature: 0.2 },
  });
  const notes = textOf(research);
  const sources = sourcesOf(research);
  if (!notes.trim()) throw new Error("The research phase returned no findings.");

  // Phase 2: structure the research into the guide format
  const structured = await callGemini({
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `Turn the following research notes into a JSON guide for a developer who wants to create and get approval for an OAuth app with this provider. Match the requested schema exactly. Keep the tone plain and practical. Every duration or approval rule must come from the notes; if the notes say something is not stated in the docs, put it in "uncertain" instead of inventing it.

RESEARCH NOTES:
${notes}`,
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: GUIDE_SCHEMA,
      temperature: 0.1,
    },
  });

  const raw = textOf(structured);
  let guide: GeneratedGuide;
  try {
    guide = JSON.parse(raw) as GeneratedGuide;
  } catch {
    throw new Error("The agent returned malformed JSON. Try again.");
  }
  guide.steps = (guide.steps || []).map((s) => ({
    ...s,
    owner: s.owner === "agent" || s.owner === "you" || s.owner === "both" ? s.owner : "both",
  }));
  return {
    guide,
    sources,
    generatedAt: new Date().toLocaleString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
    model: MODEL,
  };
}
