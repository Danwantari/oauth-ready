import { ResearchOutcome } from "./types";
import { verifyUrls } from "./link-check";

// After the agent writes a guide, open every link it used and drop or downgrade
// anything that does not resolve. Dead links get listed in `uncertain` so the
// reader sees what could not be verified instead of clicking a 404.
export async function verifyGuideLinks(outcome: ResearchOutcome): Promise<ResearchOutcome> {
  if (outcome.outcome !== "guide") return outcome;
  const g = outcome.guide;
  const urls = [
    ...outcome.sources.map((s) => s.url),
    ...g.steps.map((s) => s.url || ""),
    ...g.claims.map((c) => c.source || ""),
    g.timeBasis?.url || "",
    ...(g.later || []).map((l) => l.source || ""),
  ].filter(Boolean);
  if (!urls.length) return outcome;

  const ok = await verifyUrls(urls);
  const dead = [...ok.entries()].filter(([, v]) => !v).map(([u]) => u);
  if (!dead.length) return outcome;
  const isDead = (u?: string) => !!u && !ok.get(u);

  return {
    ...outcome,
    sources: outcome.sources.filter((s) => !isDead(s.url)),
    guide: {
      ...g,
      steps: g.steps.map((s) => (isDead(s.url) ? { ...s, url: "" } : s)),
      claims: g.claims.map((c) => (isDead(c.source) ? { ...c, source: undefined, confidence: "unsure" as const } : c)),
      later: (g.later || []).map((l) => (isDead(l.source) ? { ...l, source: undefined, confidence: "unsure" as const } : l)),
      timeBasis: g.timeBasis && isDead(g.timeBasis.url) ? { ...g.timeBasis, url: "" } : g.timeBasis,
      uncertain: [
        ...(g.uncertain || []),
        ...dead.map((u) => `A source link could not be opened and was removed: ${u}`),
      ],
    },
  };
}
