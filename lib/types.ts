export type StepOwner = "agent" | "you" | "both";
export type ClaimStatus = "verified" | "corrected" | "learned" | "unverified";

export interface GuideStep {
  title: string;
  detail: string;
  owner: StepOwner;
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

export interface Source {
  title: string;
  url: string;
}

export interface Guide {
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
}
