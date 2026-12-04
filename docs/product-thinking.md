# OAuth Ready: product thinking (plain words)

Everything below is either from the docs we read (4 Dec 2026, sources listed at the end) or marked as my judgment. No usage numbers exist, so none are used.

## 1. Who the developer is
Two people look similar but need different things.
- **Agent builder.** Builds an AI agent that acts in users' apps (Slack, Gmail, Notion). OAuth is a blocker on the way to their real product. They want the fastest path to "my users can connect". Often a managed OAuth app is enough.
- **SaaS developer.** Ships a product that is itself listed with providers. They need their own OAuth app, their own name on the consent screen, and a public listing. They accept longer reviews.
The app is aimed at the agent builder first (the brief says "developers and agent builders"). The guides still work for the second, because bring-your-own is covered.

## 2. The three layers (the root of the confusion)
1. Provider OAuth app: the registration at the provider (client ID, secret, redirect URL, scopes, possibly a review).
2. The developer's integration: the product that uses it and stores tokens.
3. The users' connections: each person pressing Allow.
One app, many connections. A problem at layer 1 (not yet approved) shows up at layer 3 (warning screens, caps, blocked users).

## 3. Pain points across the journey, and what our app does about each
Key: SOLVES / PARTLY / DOES NOT.

| Pain point | Evidence | Our app |
|---|---|---|
| Not knowing if you even need your own app | Composio's toolkit pages say managed OAuth is available for all five of our providers | PARTLY. Every guide has a managed-OAuth note. It tells you the option exists. It does not decide for you. |
| Registering the provider app | GitHub's guide: a short form, no approval | SOLVES the "what do I fill in" part with step lists tagged agent / you / shared. Does not do the registration itself. |
| Not knowing how long it takes | Slack's marketplace review guide: functional review of up to ten weeks and a 10-active-workspace prerequisite. Google: brand check is automated, sensitive-scope review can take up to 10 days, restricted scopes need a security assessment | SOLVES the expectation part: hands-on time and provider wait are shown separately, with source and date. These are stated maximums from the provider, not measured averages. |
| Scopes (which ones, and which are gated) | LinkedIn: three permissions are self-serve and the valuable ones are partner-gated. Google: scopes split into sensitive and restricted with different reviews | PARTLY. Guides explain which scopes trigger review. It does not read your code and tell you your exact scope list. |
| Consent screen and verification | Google: unverified apps show a warning, testing mode caps at 100 test users | SOLVES the explanation. DOES NOT prepare your submission (demo video, privacy policy, domain). |
| Redirect URIs | GitHub guide and blocker playbook: callback must match exactly, up to 10 can be registered | PARTLY. It lists the common error and the fix. It cannot check your actual URLs. |
| Token refresh and expiry | Google: testing mode shortens refresh token lifetime | DOES NOT. Only mentioned where it comes from the approval state. This is a build and runtime problem, not a setup guide problem. |
| Per-user connections and multi-tenant | The brief's layer 3. Composio's managed apps exist partly to handle this | DOES NOT. We explain the concept, we do not store or manage connections. This is what Composio itself sells. |
| Provider changes its rules | Docs change; our guides carry a check date | PARTLY. Dated verification log, no automatic re-checking yet. |
| A provider we have no guide for | The brief asks for live generation for any app | PARTLY. The live agent searches and drafts a guide with sources and an "unsure about" list, but it is untested with a real key and its output is an unverified draft. |

Honest summary: the app is strongest on "what will this cost me in time and effort, and what do I do next". It is weak on the actual doing (registering, submitting, handling tokens). It tells a developer where an agent can help and where they must take over, but it does not do the setup for them.

## 4. Product decisions and why
- **Scope: guidance for setup and approval only.** The brief asks for that. Token handling and connection management are a different, bigger product (and what Composio sells).
- **Five apps, chosen to span the range.** GitHub (no approval), Notion (works at once, optional listing), LinkedIn (scope-gated partner approval), Google (layered reviews), Slack (long public review). The spectrum is the point; a mental model from five transfers to the sixth. The brief says a few varied apps are enough.
- **Live research agent.** The brief requires it. Two steps: search for official docs, then structure into the same guide format. Output is labelled a draft with sources and a list of what it was unsure about.
- **Verification log on every guide.** The brief asks to "show what you learned, corrected, or could not verify". Real example: I first marked GitHub "no managed OAuth" and Google "unverified". The per-toolkit pages showed both were "yes", so I corrected the notes and logged it.
- **Effort and wait shown separately.** My judgment: the wait is what surprises people, and the brief names it ("including any wait for approval").
- **Steps tagged agent / you / shared.** Answers the brief's "what an agent can do for them and where they need to take over".

## 5. What we deliberately skipped
- Creating real OAuth apps or submitting for review (needs personal accounts, real products; the brief says completed approvals are not required). So timings rest on docs, not on our own attempts. This is stated in the app.
- Accounts, saved guides, database, alerts, auto-published generated guides.
- Token refresh handling, connection storage, multi-tenant (see section 3).
- 100 guides (the brief says not needed).

## 6. How success would be measured (proposal, no data yet)
These are proposals, not results.
- Does a developer reach the right decision (managed or own app) without asking someone? Test by giving a stranger a provider and watching.
- Are guide claims correct? Share of load-bearing claims that survive a source check, per guide.
- Generated guides: how often a human reviewer needs to correct a key claim.
- Freshness: age of the last check per guide.
- Sharing: whether guides get sent to teammates (the brief wants shareable).

## 7. Next steps
1. Test live generation with a real key on several unfamiliar apps, and write down where it fails.
2. Try a real setup for one or two providers with sandbox accounts and record where docs and reality differ.
3. Seed more apps from the managed directory and toolkit pages, verify claims, then publish.
4. Re-check guides on a schedule.
5. Consider covering the post-approval problems (refresh, per-user connections) as a separate surface.

## Sources read (4 Dec 2026)
- https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app
- https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide/
- https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview
- https://developers.notion.com/guides/connections-and-tokens/public-integrations/marketplace-listing
- https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification
- https://support.google.com/cloud/answer/9110914
- https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access
- https://docs.composio.dev/toolkits/managed-auth and the toolkit pages: github, slack, notion, gmail, googlecalendar, googledrive, linkedin
