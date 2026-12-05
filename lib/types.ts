export type StepOwner = "agent" | "you" | "both";
export type ClaimStatus = "verified" | "corrected" | "learned" | "unverified";

export interface GuideStep {
  title: string;
  detail: string;
  owner: StepOwner;
  url?: string;   // the console or docs page for this exact step
  stuck?: string; // the most common mistake at this step and its fix
}

export interface VerificationEntry {
  claim: string;
  status: ClaimStatus;
  source?: string;
  note?: string;
}

export interface Blocker {
  symptom: string;
  fix: string;
}

export type Confidence = "docs" | "developers" | "unsure";

export interface Source {
  title: string;
  url: string;
  confidence?: Confidence;
}

export interface TimeBasis {
  label: "Stated by provider" | "Reported by developers" | "Not stated by provider";
  url: string;
  note?: string;
}

export interface Phases {
  now: string[];
  after: { when: string; items: string[] }[];
  whileWaiting: string[];
}

export interface LaterChange {
  change: string;
  cost: string;
  confidence: Confidence;
  source?: string;
}

export interface Probe {
  label: string;
  request: string;
  observed: string;
  shows: string;
  doesNotShow: string;
}

export interface Evidence {
  tested: string[];
  sourced: string[];
  uncertain: string[];
}

export interface GuideExtras {
  timeBasis: TimeBasis;
  phases: Phases;
  later: LaterChange[];
  evidence: Evidence;
  probes: Probe[];
}

export interface Claim {
  claim: string;
  confidence: Confidence;
  source?: string;
}

export interface Guide extends GuideExtras {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  effort: 1 | 2 | 3 | 4 | 5;
  effortNote: string;
  yourWork: string;
  providerWait: string;
  waitScore: number; // 0-100 position on the log wait-scale (0 = minutes, 100 = months)
  approval: string;
  shortVersion: string[];
  steps: GuideStep[];
  requirements: string[];
  gotchas: string[];
  agentCan: string[];
  youMust: string[];
  blockers: Blocker[];
  composio: { managed: "yes" | "no" | "partial"; note: string };
  verification: { checkedAt: string; entries: VerificationEntry[] };
  sources: Source[];
}

export interface GeneratedGuide {
  name: string;
  category: string;
  tagline: string;
  effort: number;
  effortNote: string;
  yourWork: string;
  providerWait: string;
  approval: string;
  shortVersion: string[];
  steps: GuideStep[];
  requirements: string[];
  gotchas: string[];
  agentCan: string[];
  youMust: string[];
  blockers: Blocker[];
  uncertain: string[];
  timeBasis: TimeBasis;
  phases: Phases;
  later: LaterChange[];
  claims: Claim[];
}

export type ResearchOutcome =
  | { outcome: "guide"; guide: GeneratedGuide; sources: Source[]; generatedAt: string; model: string }
  | { outcome: "no_oauth" | "not_found" | "no_sources"; explanation: string; sources: Source[]; generatedAt: string; model: string };
