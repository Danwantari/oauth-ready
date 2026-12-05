import { GeneratedGuide } from "./types";
import { Goal, planData } from "./plan-data";
import { getGuide } from "./guides";
import { provider } from "./research";
import { callGroqJSON } from "./groq";
import { callGeminiJSON } from "./gemini";
import type { Plan, PlanAnswers } from "./plan";

// Builds the fact pack the plan agent may use, and nothing else.
function factsFor(a: PlanAnswers): { appName: string; facts: unknown; allowedScopes: string[]; factsText: string } {
  if (a.slug) {
    const g = getGuide(a.slug);
    const d = planData[a.slug];
    if (!g || !d) throw new Error("Unknown app.");
    const allowedScopes = Object.values(d.scopeSets).flat().map((s) => s.scope);
    const facts = {
      app: g.name,
      approval: g.approval,
      providerWait: g.providerWait,
      timeBasis: g.timeBasis,
      steps: g.steps,
      gotchas: g.gotchas,
      blockers: g.blockers,
      verifiedFacts: g.verification.entries.map((e) => `${e.status}: ${e.claim}${e.source ? ` (${e.source})` : ""}`),
      scopeOptions: d.scopeSets,
      reviewRules: { whenNeeded: d.reviewNeeded, whenNotNeeded: d.reviewNotNeeded },
      soloNote: d.soloNote,
      offlineNote: d.offlineNote,
      consoleUrl: d.consoleUrl,
      suggestedRedirectPath: d.redirectPath,
    };
    return { appName: g.name, facts, allowedScopes, factsText: JSON.stringify(facts) };
  }
  const g = a.liveGuide as GeneratedGuide;
  const scopeClaims = (g.claims || []).filter((c) => /scope|permission|capabilit/i.test(c.claim)).map((c) => c.claim);
  const facts = {
    note: "These facts come from an UNVERIFIED generated guide. Treat them as leads, and say so in caveats.",
    app: g.name,
    approval: g.approval,
    providerWait: g.providerWait,
    timeBasis: g.timeBasis,
    steps: g.steps,
    gotchas: g.gotchas,
    blockers: g.blockers,
    claims: g.claims,
    uncertain: g.uncertain,
  };
  return { appName: g.name, facts, allowedScopes: scopeClaims, factsText: JSON.stringify(facts) };
}

const SHAPE = `Reply with one JSON object only, this shape:
{
  "scopes": [{"scope": "...", "why": "..."}],
  "review": {"needed": "...", "detail": "..."},
  "order": ["..."],
  "justifications": [{"scope": "...", "text": "..."}],
  "reviewAnswers": [{"q": "...", "a": "..."}],
  "videoScript": ["..."],
  "privacyChecklist": ["..."],
  "redirectUrls": ["..."],
  "caveats": ["..."]
}`;

function promptFor(a: PlanAnswers, appName: string, factsText: string): { system: string; user: string } {
  const goalText = a.goals.map((g) => ({ read: "read the user's data", write: "write or act as the user", offline: "act while the user is offline" })[g]).join("; ");
  const system = `You draft an OAuth setup plan for a developer connecting ${appName} to their AI agent.
STRICT GROUNDING RULES:
- Use ONLY the verified facts below. Never introduce a scope, permission, duration, user cap, fee, eligibility rule or requirement that is not in them.
- "scopes" must come from the scope options in the facts, picked to fit the developer's goals - the smallest set. Prefer the least sensitive option that covers the goal; when several options could apply, pick the safe default and list the alternatives with their trade-offs in "caveats". If the right scope is not listed, say so in "caveats" instead of inventing one.
- Any fact you need that the verified data does not state goes into "caveats", starting with "Not in the verified data:". Do not state it as fact anywhere else.
- review.needed is one or two sentences adapted from reviewRules.whenNeeded to this developer's case (never just "yes" or "no"). review.detail does the same from reviewRules.whenNotNeeded.
- If a goal has no scope options in the facts, do not drop it silently: explain in "caveats" how it is covered, using the offlineNote when one is present.
- Drafts (justifications, reviewAnswers, videoScript, privacyChecklist) are templates the developer edits: plain words, first person, no invented metrics or company names.
- redirectUrls come from the suggestedRedirectPath in the facts (production and localhost variants).
${SHAPE}`;
  const user = `Developer case: goals = ${goalText}. Builder = ${a.who === "solo" ? "solo developer" : "a company"}.
VERIFIED FACTS (the only source you may use):
${factsText}`;
  return { system, user };
}

interface RawPlan {
  scopes?: { scope: string; why: string }[];
  review?: { needed: string; detail: string };
  order?: string[];
  justifications?: { scope: string; text: string }[];
  reviewAnswers?: { q: string; a: string }[];
  videoScript?: string[];
  privacyChecklist?: string[];
  redirectUrls?: string[];
  caveats?: string[];
}

// Drops anything the model stated that the verified facts do not support.
function validate(raw: RawPlan, allowedScopes: string[], factsText: string): { plan: RawPlan; dropped: string[] } {
  const dropped: string[] = [];
  const okScope = (s: string) => allowedScopes.some((a) => s.toLowerCase().includes(a.toLowerCase()) || a.toLowerCase().includes(s.toLowerCase()));
  const scopes = (raw.scopes || []).filter((s) => {
    const ok = okScope(s.scope);
    if (!ok) dropped.push(`Scope not in the verified data, removed: "${s.scope}"`);
    return ok;
  });
  const kept = new Set(scopes.map((s) => s.scope));
  const justifications = (raw.justifications || []).filter((j) => {
    const ok = [...kept].some((k) => j.scope.includes(k) || k.includes(j.scope));
    if (!ok) dropped.push(`Justification for a scope not in the plan, removed: "${j.scope}"`);
    return ok;
  });
  // Figures must come from the facts. Check numbers in review text.
  const factNumbers = new Set((factsText.match(/\d[\d,]*/g) || []).map((n) => n.replace(/,/g, "")));
  const caveats = [...(raw.caveats || [])];
  const review = raw.review || { needed: "", detail: "" };
  for (const field of ["needed", "detail"] as const) {
    const nums = (review[field].match(/\d[\d,]*/g) || []).map((n) => n.replace(/,/g, ""));
    if (nums.some((n) => !factNumbers.has(n))) {
      caveats.push(`A number in the review summary ("${review[field].slice(0, 80)}") is not in the verified data - treat it as unsure.`);
    }
  }
  return { plan: { ...raw, scopes, justifications, review, caveats }, dropped };
}

export async function buildPlanLLM(a: PlanAnswers): Promise<Plan & { mode: "llm" }> {
  const { appName, facts, allowedScopes, factsText } = factsFor(a);
  const { system, user } = promptFor(a, appName, factsText);
  const p = provider();
  if (!p) throw new Error("no-key");
  const raw = (p === "groq" ? await callGroqJSON(system, user) : await callGeminiJSON(`${system}\n\n${user}`)) as RawPlan | null;
  if (!raw) throw new Error("The agent returned nothing.");
  const { plan, dropped } = validate(raw, allowedScopes, factsText);
  return {
    appName,
    who: a.who,
    scopes: plan.scopes || [],
    review: plan.review || { needed: "", detail: "" },
    order: plan.order || [],
    artifacts: {
      justifications: plan.justifications || [],
      reviewAnswers: plan.reviewAnswers || [],
      videoScript: plan.videoScript || [],
      privacyChecklist: plan.privacyChecklist || [],
      redirectUrls: plan.redirectUrls || [],
    },
    caveats: [...dropped, ...(plan.caveats || [])],
    mode: "llm",
  };
}
