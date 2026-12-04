# Composio take-home: what they asked, what we built, how to explain it

## 1. What Composio actually asked (plain words)
Composio lets AI agents connect to apps (Slack, Gmail, GitHub). For many apps, a developer must first create an "OAuth app" with that provider and sometimes get it approved. That can take 10 minutes or 10 weeks, and nobody tells you which up front.

Your job: build a working web experience where a developer looks up an app and gets a guide that says:
1. How easy or hard it is.
2. Time and effort, including the approval wait.
3. Requirements and gotchas.
4. What an AI agent can do vs where the human must step in.
Also: type any new app and an agent researches it and generates the guide live. They may test with an app you did not prepare.
Show: a few real apps with different difficulty, what you tested, what sources say, what is uncertain.
Deliver: live link, GitHub repo, short README (setup, key decisions, limits). No credentials. 6-8 hours, no deadline.

## 2. Key terms (know these cold)
- OAuth app: the identity a developer registers with a provider (Google, Slack) so users can click "Allow" and connect their account.
- Consent screen: the "This app wants access to..." page users see.
- Scope: a specific permission (read calendar, post message).
- Sensitive/restricted scope: scopes Google reviews manually. Restricted adds a security assessment.
- Marketplace listing: optional public directory. Often has its own review.
- Managed OAuth (Composio): Composio owns the approved OAuth app, so the developer skips setup.

## 3. What we built
OAuth Ready: Next.js site. Library of 5 guides + live research page + method page.
- GitHub: no approval, 10 minutes. 
- Notion: OAuth instant, listing review 5-10 business days (optional). Trap: installation scope can't be changed later.
- LinkedIn: only profile, email, post-as-member are self-serve; rest is partner programs.
- Google: brand check automated; sensitive scopes up to 10 days with video; restricted add security assessment.
- Slack: instant for own workspace; Marketplace needs 10+ active workspaces, then up to 10 weeks functional review.
Why these five: they span minutes to months, so one mental model transfers to the next 95.

## 4. How live research works
Type an app. Server calls Gemini with Google Search grounding. Phase 1: research official docs, answer 7 fixed questions, collect source URLs. Phase 2: convert notes into the guide schema. Anything the docs did not state goes in "uncertain". Output is labelled unverified with sources.

## 5. How we verified
Library facts came from official docs read 4 Dec 2026, each with a source URL in the verification log. Statuses: verified, corrected (research changed an assumption, e.g. Slack review is weeks not days), learned (non-obvious finding), unverified (stated honestly).
Honest limit: we did not create real OAuth apps or submit reviews. Say that first, it is stronger than being caught.

## 6. 90-second pitch
"The problem is developers can't tell if connecting an app is an hour or a month. I built a library of guides that answer that, with sources, plus a live agent for any new app. I chose five providers spanning no-approval to weeks of review, and every claim shows its source and check date. I didn't create real apps, so I label that clearly. With more time I'd attempt real setups for top providers and track where docs and reality differ."

## 7. Likely follow-ups and answers
- Why these 5? Spread of difficulty; each teaches a different blocker type.
- How do you know it's accurate? Official docs, per-claim source and date, corrections logged, unknowns marked.
- What if the live agent is wrong? It is labelled unverified, lists sources and doubts; next step is human check of load-bearing claims or a second verifier pass.
- Why Gemini? Free tier, built-in search grounding with citations. Swappable.
- How would you reach 100 apps? Seed from Composio's managed catalog, agent drafts, human verifies the review-time claims, re-check on a schedule.
- What would you measure? Guide-to-completed-setup rate, support questions per provider, time-to-first-connection.
- What did you not do? Real setups, measured approval times. Say it plainly.
- Biggest product decision? Separating "works" from "listed" from "which scopes", since the wait lives in different places per provider.

## 8. Do not
Do not claim you tested real approvals. Do not quote review times as averages (they are stated maximums). Do not say Gmail/Calendar are not managed by Composio as fact (unverified).
